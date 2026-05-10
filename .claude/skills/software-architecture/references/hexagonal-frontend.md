# Hexagonal Architecture for Frontend SPAs

## The Core Idea

Hexagonal applies in frontend for the same reason it applies in backend: business logic must not depend on the framework or infrastructure. A `calculateDiscount()` function doesn't need React. A `CartItem` entity doesn't need `fetch`. The goal is a domain layer you can test without mounting components, call without a browser, and migrate between React, Vue, or Solid without touching business rules.

## Layer Map

```
┌────────────────────────────────────────────────────┐
│           Input Adapters  (driving)                │
│   React Components, Hooks, Event Handlers          │
├────────────────────────────────────────────────────┤
│              Input Ports                           │
│   Use Case Interfaces  (what the user can do)      │
├────────────────────────────────────────────────────┤
│                  DOMAIN                            │
│  Pure TypeScript — Entities, Value Objects,        │
│  Domain Services.  No React, no fetch, no storage  │
├────────────────────────────────────────────────────┤
│              Output Ports                          │
│   Repository and Service Interfaces                │
├────────────────────────────────────────────────────┤
│           Output Adapters  (driven)                │
│   fetch/axios, localStorage, Zustand, IndexedDB    │
└────────────────────────────────────────────────────┘
```

## The Dependency Rule

Dependencies point inward. Always.

```
UI Components → Hooks → Use Cases → Domain
Output Adapters → Output Ports → Domain
```

The domain imports nothing from outside itself. No `useState`. No `axios`. No `localStorage`. If a file in `domain/` has an import that isn't another domain file or a pure TS utility, it's a violation.

## TypeScript Example — Shopping Cart

### Domain Entity

```typescript
// domain/cart/CartItem.ts
export class CartItem {
  constructor(
    readonly productId: string,
    readonly name: string,
    readonly price: number,
    public quantity: number,
  ) {}

  get subtotal(): number {
    return this.price * this.quantity;
  }

  increment(): CartItem {
    return new CartItem(this.productId, this.name, this.price, this.quantity + 1);
  }
}
```

### Output Port (Repository Interface)

```typescript
// ports/ICartRepository.ts
import type { CartItem } from '../domain/cart/CartItem';

export interface ICartRepository {
  load(): CartItem[];
  save(items: CartItem[]): void;
  clear(): void;
}
```

### Application Use Case

```typescript
// application/cart/AddToCartUseCase.ts
import type { CartItem } from '../../domain/cart/CartItem';
import type { ICartRepository } from '../../ports/ICartRepository';

export class AddToCartUseCase {
  constructor(private readonly repo: ICartRepository) {}

  execute(productId: string, name: string, price: number): CartItem[] {
    const items = this.repo.load();
    const existing = items.find(i => i.productId === productId);

    const updated = existing
      ? items.map(i => i.productId === productId ? i.increment() : i)
      : [...items, new CartItem(productId, name, price, 1)];

    this.repo.save(updated);
    return updated;
  }
}
```

### Output Adapter (localStorage)

```typescript
// adapters/storage/LocalStorageCartRepository.ts
import { CartItem } from '../../domain/cart/CartItem';
import type { ICartRepository } from '../../ports/ICartRepository';

export class LocalStorageCartRepository implements ICartRepository {
  private readonly KEY = 'cart';

  load(): CartItem[] {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) return [];
    return (JSON.parse(raw) as { productId: string; name: string; price: number; quantity: number }[])
      .map(d => new CartItem(d.productId, d.name, d.price, d.quantity));
  }

  save(items: CartItem[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(items));
  }

  clear(): void {
    localStorage.removeItem(this.KEY);
  }
}
```

### Input Adapter (React Hook)

```typescript
// ui/hooks/useCart.ts
import { useState } from 'react';
import { AddToCartUseCase } from '../../application/cart/AddToCartUseCase';
import { LocalStorageCartRepository } from '../../adapters/storage/LocalStorageCartRepository';
import type { CartItem } from '../../domain/cart/CartItem';

const repo = new LocalStorageCartRepository();
const addToCart = new AddToCartUseCase(repo);

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => repo.load());

  function add(productId: string, name: string, price: number) {
    setItems(addToCart.execute(productId, name, price));
  }

  return { items, add, total: items.reduce((sum, i) => sum + i.subtotal, 0) };
}
```

### Component (Input Adapter leaf)

```tsx
// ui/components/AddToCartButton.tsx
import { useCart } from '../hooks/useCart';

interface Props {
  productId: string;
  name: string;
  price: number;
}

export function AddToCartButton({ productId, name, price }: Props) {
  const { add } = useCart();
  return <button onClick={() => add(productId, name, price)}>Add to cart</button>;
}
```

## Directory Structure

```
src/
├── domain/
│   └── cart/
│       └── CartItem.ts                     ← pure entity
├── application/
│   └── cart/
│       └── AddToCartUseCase.ts             ← orchestrates domain + ports
├── ports/
│   └── ICartRepository.ts                 ← output port interface
├── adapters/
│   ├── api/
│   │   └── ApiCartRepository.ts           ← driven adapter (remote API)
│   └── storage/
│       └── LocalStorageCartRepository.ts
└── ui/
    ├── hooks/
    │   └── useCart.ts                     ← input adapter
    └── components/
        └── AddToCartButton.tsx
```

## Swapping Adapters

The power of this structure: moving from localStorage to a remote API touches only one file.

```typescript
// swap without touching domain or use case:
const repo = new ApiCartRepository('https://api.example.com');
const addToCart = new AddToCartUseCase(repo);
```

For apps that need DI across the component tree, wire adapters in a React context provider at the root and inject via a custom hook.

## When NOT to Use This in Frontend

- CRUD dashboards with no real domain logic (form → API → table)
- Prototypes and MVPs where speed matters more than structure
- Apps where all "business logic" is display formatting
- Teams unfamiliar with ports & adapters — the learning curve is real

The signal to apply it: you have domain rules (pricing, eligibility, state machines, multi-step flows) that you'd want to unit-test without mounting components or mocking `fetch`.

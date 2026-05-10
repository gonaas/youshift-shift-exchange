# Hexagonal Architecture (Ports & Adapters)

Created by Alistair Cockburn. The domain has zero knowledge of infrastructure.

## The Dependency Rule

Dependencies only point inward:

```
Adapters → Ports → Domain
```

The domain never imports from adapters. If you see an ORM model or an HTTP client inside a domain entity, the rule is broken.

## Visual Structure

```
         [HTTP]  [CLI]  [Tests]
            \      |      /
             v     v     v
        ┌─── INPUT PORTS ───────┐
        │                       │
        │        DOMAIN         │
        │  (entities + rules,   │
        │   no framework code)  │
        │                       │
        └─── OUTPUT PORTS ──────┘
             /     |      \
            v      v       v
         [DB]  [Email]  [External APIs]
```

- **Input ports**: interfaces for driving the domain (use cases, command handlers)
- **Output ports**: interfaces the domain depends on to do its work (repositories, notifiers, external services)
- **Adapters**: concrete implementations of ports — they live outside the domain

## Python Example

```python
# Domain — pure, no external imports
from dataclasses import dataclass, field
from typing import List

@dataclass
class Order:
    id: str
    items: List[str] = field(default_factory=list)
    status: str = "pending"

    def place(self) -> None:
        if not self.items:
            raise ValueError("Cannot place an empty order")
        self.status = "placed"


# Output Port (contract)
from abc import ABC, abstractmethod

class IOrderRepository(ABC):
    @abstractmethod
    def save(self, order: Order) -> None: ...

    @abstractmethod
    def find_by_id(self, order_id: str) -> Order: ...


class INotifier(ABC):
    @abstractmethod
    def notify(self, message: str) -> None: ...


# Application layer (use case)
class PlaceOrderUseCase:
    def __init__(self, repo: IOrderRepository, notifier: INotifier):
        self.repo = repo
        self.notifier = notifier

    def execute(self, order_id: str, items: List[str]) -> None:
        order = Order(id=order_id, items=items)
        order.place()
        self.repo.save(order)
        self.notifier.notify(f"Order {order_id} placed")


# Infrastructure Adapter
import psycopg2

class PostgresOrderRepository(IOrderRepository):
    def save(self, order: Order) -> None:
        # SQL here — domain never sees this
        ...

    def find_by_id(self, order_id: str) -> Order:
        ...
```

## TypeScript Example

```typescript
// Domain
export class Order {
  constructor(
    public readonly id: string,
    private items: string[],
    private status: 'pending' | 'placed' = 'pending'
  ) {}

  place(): void {
    if (this.items.length === 0) throw new Error('Cannot place empty order')
    this.status = 'placed'
  }
}

// Output Ports
export interface OrderRepository {
  save(order: Order): Promise<void>
  findById(id: string): Promise<Order>
}

export interface Notifier {
  notify(message: string): Promise<void>
}

// Use Case
export class PlaceOrderUseCase {
  constructor(
    private repo: OrderRepository,
    private notifier: Notifier
  ) {}

  async execute(id: string, items: string[]): Promise<void> {
    const order = new Order(id, items)
    order.place()
    await this.repo.save(order)
    await this.notifier.notify(`Order ${id} placed`)
  }
}

// Adapter
export class PrismaOrderRepository implements OrderRepository {
  async save(order: Order): Promise<void> {
    // Prisma call here
  }
  async findById(id: string): Promise<Order> {
    // Prisma call here
  }
}
```

## Directory Structure

**Python (FastAPI):**
```
src/
├── domain/
│   ├── order.py          # entities + business rules
│   └── exceptions.py
├── ports/
│   ├── order_repository.py
│   └── notifier.py
├── application/
│   └── place_order.py    # use cases
├── adapters/
│   ├── postgres_order_repo.py
│   └── sendgrid_notifier.py
└── entrypoints/
    └── http/
        └── orders_router.py
```

**TypeScript (NestJS / Express):**
```
src/
├── domain/
│   └── order.ts
├── ports/
│   ├── order-repository.ts
│   └── notifier.ts
├── application/
│   └── place-order.use-case.ts
├── infrastructure/
│   ├── prisma-order.repository.ts
│   └── sendgrid.notifier.ts
└── http/
    └── orders.controller.ts
```

## When NOT to Use Hexagonal

- Simple CRUD with no business rules (just adds complexity for no gain)
- Scripts or one-off tools
- Prototypes where the goal is speed, not longevity

The tell: if you can describe the entire "business logic" as "validate input, save to DB, return response" — you probably don't need hexagonal.

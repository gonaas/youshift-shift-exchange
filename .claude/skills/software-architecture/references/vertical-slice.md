# Vertical Slice Architecture

Organizar el código por **dominio/feature**, no por capa técnica.

## El Problema que Resuelve

La organización por capas horizontales escala mal:

```
# Organización horizontal (problema)
src/
├── controllers/
│   ├── orders_controller.py      # 800 líneas
│   ├── payments_controller.py
│   ├── users_controller.py
│   └── inventory_controller.py
├── services/
│   ├── order_service.py
│   ├── payment_service.py
│   ├── user_service.py
│   └── inventory_service.py
└── repositories/
    ├── order_repo.py
    ├── payment_repo.py
    ├── user_repo.py
    └── inventory_repo.py
```

Para entender qué hace el dominio `orders`, tienes que saltar entre 4 carpetas distintas. Cuando el equipo crece, cada carpeta se convierte en un campo de batalla.

## La Solución: Slices Verticales

Cada dominio es un módulo autónomo que contiene todo lo que necesita:

```
# Organización vertical (solución)
src/
├── orders/
│   ├── domain/
│   │   ├── order.py              # entidad + reglas
│   │   └── exceptions.py
│   ├── ports/
│   │   ├── order_repository.py   # interface
│   │   └── notifier.py
│   ├── application/
│   │   ├── place_order.py        # use case
│   │   └── cancel_order.py
│   ├── adapters/
│   │   ├── postgres_order_repo.py
│   │   └── sendgrid_notifier.py
│   └── http/
│       └── orders_router.py
├── payments/
│   ├── domain/
│   ├── ports/
│   ├── application/
│   ├── adapters/
│   └── http/
├── users/
│   └── ...
└── inventory/
    └── ...
```

Todo lo de `orders` vive en `orders/`. Para entender el dominio, abres una carpeta.

## Cómo Combina con Hexagonal

Son complementarios, no alternativos:

- **Hexagonal** define las reglas *dentro* de cada slice (dominio → ports → adapters)
- **Vertical Slice** define cómo se *agrupan* los slices entre sí

```
Vertical Slice  →  [orders/]  [payments/]  [users/]
                       ↓
Hexagonal       →  domain → ports → adapters (dentro de cada uno)
```

## Python (FastAPI)

```
src/
├── orders/
│   ├── __init__.py
│   ├── domain/
│   │   └── order.py
│   ├── ports/
│   │   └── order_repository.py
│   ├── application/
│   │   └── place_order.py
│   ├── adapters/
│   │   └── postgres_order_repo.py
│   └── router.py              # FastAPI router del slice
├── payments/
│   └── ...
└── main.py                    # ensambla todos los routers
```

```python
# main.py — ensambla slices
from fastapi import FastAPI
from orders.router import router as orders_router
from payments.router import router as payments_router

app = FastAPI()
app.include_router(orders_router, prefix="/orders")
app.include_router(payments_router, prefix="/payments")
```

## TypeScript (NestJS)

NestJS ya usa modules — cada module es un slice:

```
src/
├── orders/
│   ├── orders.module.ts        # wires everything
│   ├── domain/
│   │   └── order.ts
│   ├── ports/
│   │   └── order-repository.ts
│   ├── application/
│   │   └── place-order.use-case.ts
│   ├── infrastructure/
│   │   └── prisma-order.repository.ts
│   └── http/
│       └── orders.controller.ts
├── payments/
│   └── payments.module.ts
└── app.module.ts              # importa todos los modules
```

## Cuándo Usarlo

Usarlo cuando el sistema tiene **2 o más dominios claramente separados** con poca lógica compartida entre ellos.

**Señales de que lo necesitas:**
- La carpeta `services/` tiene más de 8-10 archivos de dominios distintos
- Para entender "qué hace orders", tienes que revisar 4 carpetas
- Dos devs tocan los mismos archivos aunque trabajen en dominios distintos
- Al agregar un campo nuevo a `Order` tienes que modificar 6 archivos en 4 carpetas

**No lo necesitas cuando:**
- El sistema tiene un solo dominio principal
- Es una app pequeña con 2-3 entidades relacionadas

## Comunicación Entre Slices

Los slices no se llaman directamente entre sí. Se comunican por:

1. **Eventos** (preferido) — `orders` publica `OrderPlaced`, `inventory` lo escucha
2. **Ports compartidos** — si `payments` necesita datos de `orders`, define un port `IOrderQuery` que `orders` implementa
3. **Nunca** importar directamente desde otro slice (`from orders.adapters.postgres_repo import ...`)

La regla: **cada slice es un módulo independiente**. Si cae el slice de `analytics`, `orders` sigue funcionando.

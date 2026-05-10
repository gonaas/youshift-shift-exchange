# Dependency Injection: Container & Provider

DI is the mechanism that wires hexagonal architecture together. The domain defines what it needs (ports); the container builds and connects everything at startup.

## Core Concepts

**Provider** — a recipe for building a single dependency:
```python
def provide_order_repository() -> IOrderRepository:
    return PostgresOrderRepository(host=os.getenv("DB_HOST"))
```

**Container** — the registry of all providers. It resolves the full dependency graph automatically:
```python
container = Container()
container.register(IOrderRepository, PostgresOrderRepository)
container.register(INotifier, SendgridNotifier)
container.register(PlaceOrderUseCase)  # auto-injects the two above
```

The container lives in the **composition root** — outside the domain, outside the adapters. It's the only place that knows about everything.

## How It Fits in Hexagonal

```
┌──────────────────────────────────┐
│           CONTAINER              │  ← wires everything at startup
│                                  │
│  IOrderRepository → PostgresImpl │
│  INotifier        → Sendgrid     │
│  IEventBus        → RabbitMQ     │
│  PlaceOrderUseCase (injected)    │
└──────────────────────────────────┘
              │
              v
     App assembled — domain
     never knew about Postgres
```

## By Framework

### FastAPI (Python) — `Depends()`

FastAPI uses function-based providers injected per-request:

```python
# providers.py
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_order_repo(db = Depends(get_db)) -> IOrderRepository:
    return SqlAlchemyOrderRepository(db)

def get_notifier() -> INotifier:
    return SendgridNotifier(api_key=settings.SENDGRID_KEY)

def get_place_order_use_case(
    repo: IOrderRepository = Depends(get_order_repo),
    notifier: INotifier = Depends(get_notifier)
) -> PlaceOrderUseCase:
    return PlaceOrderUseCase(repo, notifier)

# router.py
@router.post("/orders")
def place_order(
    payload: OrderPayload,
    use_case: PlaceOrderUseCase = Depends(get_place_order_use_case)
):
    use_case.execute(payload.order_id, payload.items)
```

### NestJS (TypeScript) — `@Module` + `@Injectable`

NestJS has a built-in IoC container driven by decorators:

```typescript
// Infrastructure module
@Module({
  providers: [
    {
      provide: ORDER_REPOSITORY,       // token (the port)
      useClass: PrismaOrderRepository, // adapter
    },
    {
      provide: NOTIFIER,
      useClass: SendgridNotifier,
    },
    PlaceOrderUseCase,
  ],
  exports: [PlaceOrderUseCase],
})
export class InfrastructureModule {}

// Use case
@Injectable()
export class PlaceOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private repo: OrderRepository,
    @Inject(NOTIFIER) private notifier: Notifier
  ) {}
}
```

### Python Pure — `dishka` or manual

For apps without a web framework or where FastAPI's `Depends` isn't enough:

```python
# Using dishka (recommended for pure Python DI)
from dishka import Provider, Scope, provide, make_container

class AppProvider(Provider):
    scope = Scope.APP

    @provide
    def order_repo(self) -> IOrderRepository:
        return PostgresOrderRepository(os.getenv("DB_URL"))

    @provide
    def notifier(self) -> INotifier:
        return SendgridNotifier(os.getenv("SG_KEY"))

    @provide
    def place_order(self, repo: IOrderRepository, notifier: INotifier) -> PlaceOrderUseCase:
        return PlaceOrderUseCase(repo, notifier)

container = make_container(AppProvider())
use_case = container.get(PlaceOrderUseCase)
```

## Testing: Swap the Container

The main power of DI in tests: swap any adapter for a fake without touching domain code.

```python
# Test: replace real adapters with in-memory fakes
class FakeOrderRepository(IOrderRepository):
    def __init__(self):
        self.saved = []
    def save(self, order): self.saved.append(order)
    def find_by_id(self, id): return next(o for o in self.saved if o.id == id)

class FakeNotifier(INotifier):
    def __init__(self):
        self.sent = []
    def notify(self, msg): self.sent.append(msg)

# Use case test: zero infrastructure, runs in milliseconds
def test_place_order_sends_notification():
    repo = FakeOrderRepository()
    notifier = FakeNotifier()
    use_case = PlaceOrderUseCase(repo, notifier)

    use_case.execute("order-1", ["item-a", "item-b"])

    assert len(notifier.sent) == 1
    assert "order-1" in notifier.sent[0]
```

## When DI is Over-Engineering

- Small apps with 2-3 dependencies — just pass them in the constructor manually
- Scripts or CLIs that run once and exit
- When the "container" would have fewer registrations than the lines of code to set it up

The signal that you need a container: you're passing the same 4-5 dependencies through 3 layers of constructors, or test setup is 50 lines of `new X(new Y(new Z()))`.

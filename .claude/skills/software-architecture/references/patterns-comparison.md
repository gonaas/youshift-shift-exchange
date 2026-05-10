# Pattern Comparison & Anti-Patterns

## When to Use Each Pattern

| Pattern | Use when | Skip when |
|---------|----------|-----------|
| **Layered / MVC** | Simple CRUD, few business rules, small team, prototype | Business rules grow complex, infra changes often |
| **Hexagonal** | Complex domain logic, multiple infra options, need testability | Pure CRUD, tiny script, throwaway code |
| **EDA in-process** | Many side effects per action, want to decouple handlers | Side effects are few and stable, need strict ordering |
| **EDA with broker** | Multiple services, different teams, need guaranteed delivery | Single app, eventual consistency is unacceptable |
| **DI Container** | Many dependencies, large app, need swap at runtime | Small app, few deps, just pass in constructor |
| **Monolito modular** | Single team, early stage, want to move fast but stay clean | Already have separate deployable services |
| **Microservices** | Multiple independent teams, truly independent scaling needs | Small team, premature scaling, adds ops overhead |

## Common Combinations

**Most common backend (medium complexity):**
```
Hexagonal + DI Container
```
Good for: SaaS backends, B2B APIs, apps with 2-5 external integrations.

**High side-effect apps:**
```
Hexagonal + EDA in-process + DI Container
```
Good for: e-commerce, booking systems, fintech — actions trigger many things.

**Multi-service systems:**
```
Hexagonal per service + EDA with broker (Kafka/RabbitMQ) + DI Container per service
```
Good for: platform products with truly independent teams/deployments.

**Starting simple, planning to grow:**
```
Hexagonal (monolith) → add EDA in-process when side effects proliferate → extract services if truly needed
```
Don't start with microservices. Start with a well-structured monolith.

## Red Flags (Anti-Patterns)

These are signals that the architecture is breaking down:

**Domain importing infrastructure:**
```python
# Bad — domain should never know about SQLAlchemy
from sqlalchemy.orm import Session
class Order:
    def save(self, db: Session): ...  # ← this is an adapter's job
```

**Fat controllers / handlers:**
```python
# Bad — controller doing business logic
@router.post("/orders")
def place_order(payload):
    if not payload.items:
        raise HTTPException(400, "Empty order")
    discount = 0.1 if len(payload.items) > 5 else 0
    total = sum(i.price for i in payload.items) * (1 - discount)
    db.execute("INSERT INTO orders ...")  # ← all logic in HTTP layer
```

**Handler calling handler:**
```python
# Bad — creates hidden coupling between use cases
class PlaceOrderHandler:
    def handle(self, cmd):
        ...
        self.send_email_handler.handle(SendEmailCommand(...))  # ← wrong
        # Use an event instead. Publish OrderPlaced, let EmailHandler react.
```

**Leaking ORM models into the domain:**
```python
# Bad — domain entity is an ORM model
class Order(Base):  # SQLAlchemy Base
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    # This entity is now coupled to the database schema
```

**Service calling service directly (across boundaries):**
```python
# Bad — OrderService knows about InventoryService
class OrderService:
    def place_order(self, order):
        ...
        self.inventory_service.reduce_stock(order.items)  # ← tight coupling
        # Should publish OrderPlaced event instead
```

**God use case (doing everything):**
```python
# Bad — one use case handles too much
class PlaceOrderUseCase:
    def execute(self):
        # validate
        # calculate discount
        # apply loyalty points
        # save order
        # send email
        # reduce inventory
        # notify analytics
        # generate invoice
        # ← split this into domain methods + events
```

## Refactoring Signals

| You see this... | Consider adding... |
|----------------|-------------------|
| Controller has if/else business logic | Move to domain entity or use case |
| Use case triggers 4+ side effects | EDA in-process |
| Same 5 dependencies passed through 3 layers | DI Container |
| Services are calling each other's methods | EDA with events |
| Tests require the full framework to run | Hexagonal (domain is untestable without it) |
| "Let me check what this controller does" in production | The layers aren't separated |

## The Hierarchy of Concerns

When in doubt, apply this order of priority:

1. **Domain correctness first** — the business logic should be right regardless of architecture
2. **Testability second** — if you can't test it fast and in isolation, the structure is wrong
3. **Infra flexibility third** — the ability to swap DB/broker/email is nice but not urgent
4. **Performance last** — optimize when you have data, not speculation

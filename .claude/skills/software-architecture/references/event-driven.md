# Event-Driven Architecture (EDA)

Components don't call each other directly. Instead, they publish events and other components react.

## Events vs Commands

| | Event | Command |
|--|-------|---------|
| Meaning | Something that already happened | A request to do something |
| Name tense | Past tense: `OrderPlaced` | Imperative: `PlaceOrder` |
| Sender knows receiver? | No | Yes |
| Can be ignored? | Yes | No (someone must handle it) |

Use **events** for side effects and integration. Use **commands** for explicit intent within the domain.

## In-Process vs Message Broker

```
In-Process (synchronous, same app)     Message Broker (async, multiple services)
──────────────────────────────────     ──────────────────────────────────────────
Publisher → EventBus                   Publisher → Kafka / RabbitMQ / SQS
               ↓                                       ↓
           Handler A                              (persisted queue)
           Handler B                                   ↓
                                               Service A consumer
                                               Service B consumer
```

**Use in-process when:**
- All handlers live in the same application
- You need synchronous behavior or simple decoupling
- You don't need guaranteed delivery or replay

**Use a message broker when:**
- Handlers live in different services or processes
- You need guaranteed delivery, retries, or replay
- Different teams own different consumers

## Python Example (In-Process)

```python
from dataclasses import dataclass
from typing import Callable, Dict, List, Type

# The event
@dataclass
class OrderPlaced:
    order_id: str
    total: float
    items: list

# Event bus
class EventBus:
    def __init__(self):
        self._handlers: Dict[Type, List[Callable]] = {}

    def subscribe(self, event_type: Type, handler: Callable) -> None:
        self._handlers.setdefault(event_type, []).append(handler)

    def publish(self, event) -> None:
        for handler in self._handlers.get(type(event), []):
            handler(event)

# Publishers (domain or application layer)
class PlaceOrderUseCase:
    def __init__(self, repo, bus: EventBus):
        self.repo = repo
        self.bus = bus

    def execute(self, order_id: str, items: list, total: float) -> None:
        order = Order(id=order_id, items=items)
        order.place()
        self.repo.save(order)
        self.bus.publish(OrderPlaced(order_id=order_id, total=total, items=items))

# Subscribers (independent of each other)
class EmailHandler:
    def handle(self, event: OrderPlaced) -> None:
        self.mailer.send(f"Order {event.order_id} confirmed — total: {event.total}")

class InventoryHandler:
    def handle(self, event: OrderPlaced) -> None:
        for item in event.items:
            self.inventory.reduce(item)

class AnalyticsHandler:
    def handle(self, event: OrderPlaced) -> None:
        self.analytics.track("order_placed", {"total": event.total})

# Wiring (in the DI container / composition root)
bus = EventBus()
bus.subscribe(OrderPlaced, EmailHandler().handle)
bus.subscribe(OrderPlaced, InventoryHandler().handle)
bus.subscribe(OrderPlaced, AnalyticsHandler().handle)
```

## TypeScript Example (In-Process)

```typescript
// Event
export class OrderPlaced {
  constructor(
    public readonly orderId: string,
    public readonly total: number
  ) {}
}

// Bus
type Handler<T> = (event: T) => void | Promise<void>

export class EventBus {
  private handlers = new Map<string, Handler<any>[]>()

  subscribe<T>(eventName: string, handler: Handler<T>) {
    const existing = this.handlers.get(eventName) ?? []
    this.handlers.set(eventName, [...existing, handler])
  }

  async publish<T>(event: T) {
    const name = (event as any).constructor.name
    for (const handler of this.handlers.get(name) ?? []) {
      await handler(event)
    }
  }
}

// Subscriber
export class EmailHandler {
  async handle(event: OrderPlaced) {
    await this.mailer.send(`Order ${event.orderId} confirmed`)
  }
}
```

## EDA in Hexagonal Architecture

In hexagonal, the event bus is an **output port** — the domain depends on the interface, not the implementation:

```python
# Port (domain knows only this)
class IEventBus(ABC):
    @abstractmethod
    def publish(self, event: Any) -> None: ...

# Adapters
class InMemoryEventBus(IEventBus): ...      # for tests
class RabbitMQEventBus(IEventBus): ...      # for production
```

## Consistency Model

EDA with in-process bus is still synchronous — all handlers run in the same transaction or request cycle.

EDA with a message broker is **eventually consistent** — the event is published, but consumers process it later. This means:
- The order is saved ✓
- The email might arrive 2 seconds later
- If the email service is down, it retries — but the order is already committed

Design your system to tolerate this. Don't assume immediate consistency across services.

## Warning Signs You Need EDA

- A single use case triggers 4+ side effects (email, stock, analytics, audit log...)
- Adding a new side effect requires modifying existing code
- Services are directly calling each other's methods across boundaries
- A failure in one side effect rolls back an unrelated operation

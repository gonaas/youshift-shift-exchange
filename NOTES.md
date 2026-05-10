# Implementation Notes

## Time

~5 hours total

---

## Why I reorganised the file structure

The README asks the evaluator to open `apps/server/src/routers/exchange.ts` and `apps/web/src/pages/Exchange.tsx`. Neither path exists — I reorganised the codebase into vertical slices before writing a single line of business logic, and I want to be upfront about that decision.

My reasoning: I wanted to treat this as a real production project rather than a throwaway exercise. In a system that's going to grow — more shift types, more rules, multiple departments, maybe multi-tenancy — a flat `routers/` folder becomes a liability fast. Organising by domain from day one keeps things isolated and makes it obvious where to add the next feature without touching unrelated code.

- Backend: `apps/server/src/exchange/infrastructure/http/router.ts` (tRPC adapter) backed by use cases in `application/` and a port in `domain/`
- Frontend: `apps/web/src/exchange/pages/Exchange.tsx` and its siblings under `apps/web/src/exchange/`

The provided server routers (`shifts`, `users`) and frontend files (`ShiftCard`, `Schedule`) were moved into their respective slice directories — no behaviour changed, only location. `store.ts` and `seed.ts` are functionally identical; the only modifications were minor type annotation additions required by the new port interface.

The `AppRouter` export from `apps/server/src/router.ts` and the tRPC client in `apps/web/src/shared/lib/trpc.ts` remain the integration points the web app uses — same shape, different source files.

---

## Trade-offs

**Hexagonal architecture + vertical slices vs. flat routers**
Each domain (exchange, shift, user) lives in its own slice with `application/`, `domain/`, and `infrastructure/` layers. Use cases depend only on `IExchangeRepository` — a typed interface — so every use case is unit-testable with a `fakeRepo` without touching `store.ts`. The tRPC router becomes a thin adapter.

This is how I'd structure a project I expect to maintain long-term. Domains stay isolated; you can swap the store for Prisma without touching business logic; you can add a new domain without worrying about what you'll break. The trade-off is more files upfront — for a spec this small it's overkill, but for anything heading to production it pays off quickly.

**Decision context always on screen**
Beyond the calendar grid, the page surfaces two persistent panels: "My offers" (with live status) and "My upcoming shifts." This is the same principle as choosing a calendar over a list — every decision on this page (post, offer, accept, withdraw) depends on knowing your own state. A nurse browsing shifts shouldn't have to navigate away to check whether she already has an offer pending or what her next three shifts look like. The cost is sidebar space; the gain is that the page is self-sufficient for the actual workflow.

**Calendar grid vs. a flat list**
The Exchange page uses a 7-day × 3-shift-type grid as the primary surface instead of a simple feed. The reason is practical: to decide whether to offer, accept, or reject a shift swap, you need to see your own schedule in context. A list tells you a shift exists; a calendar tells you whether taking it creates a conflict or leaves you with a double shift. Clinical staff think in schedules. The context panel slides in on cell selection and shows the relevant action (Post / Offer / Accept / Cancel) based on ownership and exchange state.

**Reciprocal swap only**
The system requires both parties to offer a shift — there is no unilateral coverage model ("just take my shift"). Clinical teams sometimes need one-sided coverage (sick calls, emergencies); that's a separate primitive — an open request without a paired slot — and a different product flow. Keeping the model strictly reciprocal preserves data symmetry and avoids the fairness problem of tracking who owes whom a shift across time. Coverage-only is a feature for a later iteration, not a missing piece of this one.

**Global feed, no eligibility filter**
Eligibility filtering — same ward, same licence, max-hours rules — is a product decision before it's an engineering one. Who owns those rules? Hospital HR? Each unit's charge nurse? Until that's defined, hardcoding a filter would bake in assumptions that vary by organisation. The current feed is intentionally unfiltered: it's for browsing, not curated matching. The configurable constraint pipeline mentioned in "What I'd add" is where this lives once the rules are defined.

**Poster chooses, not first-offer-wins**
Multiple nurses can offer a shift simultaneously; the poster reviews and picks one. First-offer-wins would be simpler — no pending state, no rejection flow — but it removes agency from the poster, which matters in clinical settings where staff know each other and role compatibility isn't just a data field. The cost is a more complex offer lifecycle (pending → accepted / rejected / withdrawn); the gain is the poster making an informed decision rather than a race condition deciding for them.

**Extra procedures beyond the 4-procedure spec**

| Addition | Reason |
|----------|--------|
| `exchange.cancel` | A poster needs to retract their own open exchange. Without it there is no escape hatch once a shift is posted. |
| `exchange.withdrawOffer` | An offerer needs to pull back a pending offer. Without it they are locked in until the poster decides. |
| `exchange.rejectOffer` | Lets the poster explicitly reject a single offer rather than waiting for an accept to bulk-reject the rest. |
| `exchange.listMyOffers` | Lets the sidebar show offers Alice sent so she can track their status. |
| Unit tests (34) | Each use case has a dedicated test file using a fake repo. Covers the happy path and every error code. |

---

## What I'd add or improve with more time

1. **Configurable constraint pipeline** — replace the single `slotsOverlap()` check with a pluggable chain of validators (rest-time minimums, max weekly hours, same-ward-only, license matching). The important part is that rules are configurable per organisation, department, or shift type without code changes — an ICU might allow back-to-back shifts during staffing crises while a maternity ward enforces hard rest windows.

2. **Recurring exchange patterns** — clinical staff often have stable swap relationships: Alice and Bob cover each other every Tuesday, a parent trades night shifts with a colleague during school holidays. Modelling this as a first-class concept (a recurring exchange template that auto-generates concrete exchanges) removes real admin overhead and is the kind of feature that justifies the product over a WhatsApp group.

3. **Partial shift exchanges** — the current model assumes a shift is atomic: you give up the whole thing or none of it. In reality, staff often need to cover a fragment — the first four hours for a medical appointment, the last two for school pickup. Supporting partial swaps means modelling time ranges within a `ShiftAssignment` and re-running the constraint pipeline on the resulting fragments.

4. **Fairness visibility for managers** — once exchanges are running at scale, the interesting question stops being "did the swap happen" and becomes "is the system being used fairly". A manager view should surface patterns: who consistently gives shifts away, who always accepts the unwanted slots, whether certain wards are net donors or recipients. This is what turns a swap tool into a workforce management product.

5. **Real persistence** — swap the in-memory store for Postgres; the port interface stays unchanged.

6. **Per-domain error handling** — right now errors are fairly generic tRPC codes. A production system would benefit from domain-specific error types that carry enough context for better client-side messages and structured logging.

7. **Pagination** — the exchange list currently returns everything; add cursor-based pagination for larger datasets.

8. **Notifications** — email/push when an offer is accepted or rejected.

---

## Questions I'd ask before building this in production

1. **Scheduling constraints** — Can any nurse swap with any other, or are there hard rules (same ward, same license, max consecutive hours)? Determines whether `slotsOverlap` is sufficient or whether a full constraint engine is needed.

2. **Approval workflow** — Is peer-to-peer acceptance enough, or does a charge nurse/manager need to approve? That adds a `pending_approval` state to the exchange lifecycle.

3. **Notifications** — Who gets notified at which events? (Offerer on accept/reject, poster on new offer, manager on close.) Shapes the event model significantly.

4. **Expiry / TTL** — Do open exchanges expire after N days? Affects background job requirements and UI display.

5. **Multi-offer fairness** — Is the poster free to choose any offer, or is there a priority order (seniority, FIFO)?

6. **Rollback / dispute** — If a swap is later disputed, is there a reversal mechanism? Requires an audit log and an undo flow.

7. **Regulatory audit trail** — Healthcare is regulated. Does every assignment change need a tamper-proof timestamped log? If yes, soft-deletes and append-only event sourcing replace the current mutable store.

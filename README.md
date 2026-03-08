# Shift Exchange — Take-Home Assignment

Welcome! This is a take-home coding assignment for the **Founding Full-Stack Engineer** role at YouShift.

## About YouShift

YouShift helps hospitals and care facilities manage complex staff scheduling. One of its most-used features is **shift exchange**: a nurse who can't work a shift posts it publicly, colleagues offer one of their own shifts in return, and the original nurse accepts the best fit. This assignment asks you to build a simplified version of that flow.

---

## The Feature

A shift exchange works in four steps:

1. **Post** — A user lists one of their assigned shifts as available for exchange
2. **Browse** — Other users see open exchanges in a feed
3. **Offer** — A user offers one of their own shifts in return
4. **Accept** — The original poster accepts an offer; assignments are swapped

---

## What's Provided vs. What You Implement

| Area | Status | Description |
|---|---|---|
| `packages/types/src/index.ts` | PROVIDED | Domain interfaces + Zod input schemas |
| `apps/server/src/db/seed.ts` | PROVIDED | 5 users, 18 slots, seeded exchanges |
| `apps/server/src/db/store.ts` | PROVIDED | In-memory store with read/write helpers |
| `apps/server/src/trpc.ts` | PROVIDED | tRPC init, context (userId=1 hardcoded) |
| `apps/server/src/routers/shifts.ts` | PROVIDED | `shifts.list`, `shifts.listMyAssignments` |
| `apps/server/src/routers/users.ts` | PROVIDED | `users.list` |
| `apps/web/src/components/ShiftCard.tsx` | PROVIDED | Typed card component |
| `apps/web/src/pages/Schedule.tsx` | PROVIDED | Working schedule page |
| `apps/server/src/routers/exchange.ts` | **YOUR TASK** | Implement 4 tRPC procedures |
| `apps/web/src/pages/Exchange.tsx` | **YOUR TASK** | Build the exchange board UI |

---

## Domain Concepts

| Term | Meaning |
|---|---|
| `SectionSlot` | A named time block (e.g. "Morning – Day 1", 08:00–16:00) |
| `ShiftAssignment` | Links a slot to a user (`assignedUserId`) |
| `ShiftExchange` | A posted request to swap an assignment; starts `open` |
| `ExchangeOffer` | A response to an exchange, offering another assignment |

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Start both server (port 3001) and web (port 5173)
pnpm dev
```

- Schedule page: http://localhost:5173/schedule
- Exchange board (stub): http://localhost:5173/exchange
- Health check: http://localhost:3001/health

**Requirements:** Node ≥ 18, pnpm ≥ 9

---

## Backend Task

Open `apps/server/src/routers/exchange.ts`. Each procedure has a JSDoc comment explaining exactly what to implement. In brief:

- `exchange.list` — return `ExchangeWithDetail[]` (join slots + users onto each exchange)
- `exchange.post` — validate ownership, create exchange
- `exchange.offer` — validate exchange open + ownership + no self-offer, create offer
- `exchange.accept` — validate ownership, swap assignments, close exchange

Use the `db` helpers from `apps/server/src/db/store.ts`. Throw `TRPCError` with appropriate codes (`NOT_FOUND`, `FORBIDDEN`, `BAD_REQUEST`, `CONFLICT`) for invalid states.

---

## Frontend Task

Open `apps/web/src/pages/Exchange.tsx`. The comment at the top of the file describes the four flows to build. Use the tRPC hooks from `../lib/trpc` and the types from `@shift-exchange/types`. Keep it functional — clarity over polish.

---

## Evaluation Criteria

| Criterion | What we look for |
|---|---|
| **Correctness** | All four flows work end-to-end without errors |
| **TypeScript** | Strict types, no `any`, no type assertions to avoid real errors |
| **Code quality** | Readable, well-named, appropriately factored |
| **Architecture** | Backend validation, clean separation of concerns |
| **UX** | Loading states, error messages, sensible flow |
| **Product thinking** | Edge cases considered, consistent state after mutations |

---

## Submission

Please send either:
- A **zip** of the project (exclude `node_modules/`)
- A link to a **private GitHub repository**

Include a short `NOTES.md` file (see below).

---

## NOTES.md

Please create a `NOTES.md` file at the root with brief answers to:

1. What trade-offs did you make and why?
2. What would you add or improve with more time?
3. Any questions you'd ask before building this in production?

---

## Tips

- **Time-box**: Aim for 3–4 hours. A working feature with clear code beats a polished but incomplete one.
- **Show your thinking**: Comments, commit messages, and `NOTES.md` are all signals.
- **Function over beauty**: Tailwind classes are there; use them or ignore them as you see fit.
- **Ask if stuck**: If something in the setup is unclear, reach out rather than spending an hour on config.

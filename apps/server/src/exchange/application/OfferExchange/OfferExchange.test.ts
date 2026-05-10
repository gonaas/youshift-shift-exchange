import { describe, it, expect } from 'vitest'
import { OfferExchange } from './OfferExchange'
import { AcceptOffer } from '../AcceptOffer/AcceptOffer'
import { makeFakeRepo, expectTRPCCode } from '../__fixtures__/fakeRepo'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { SectionSlot, ShiftAssignment, ShiftExchange, ExchangeOffer } from '@shift-exchange/types'

// Repo where the posted slot (08-16) overlaps with one of Alice's existing slots (12-20)
function makeOverlapRepoForOffer(): IExchangeRepository {
  const slots: SectionSlot[] = [
    { id: 1, label: 'Posted shift', startTime: '2026-01-01T08:00:00Z', endTime: '2026-01-01T16:00:00Z' },
    { id: 2, label: "Alice conflict", startTime: '2026-01-01T12:00:00Z', endTime: '2026-01-01T20:00:00Z' },
    { id: 3, label: "Alice offer", startTime: '2026-01-02T08:00:00Z', endTime: '2026-01-02T16:00:00Z' },
  ]
  const assignments: ShiftAssignment[] = [
    { id: 1, sectionSlotId: 1, assignedUserId: 2 }, // Bob posts
    { id: 2, sectionSlotId: 2, assignedUserId: 1 }, // Alice – overlaps posted
    { id: 3, sectionSlotId: 3, assignedUserId: 1 }, // Alice – would offer
  ]
  const exchange: ShiftExchange = { id: 1, postedAssignmentId: 1, postedByUserId: 2, status: 'open', offers: [] }
  const offersList: ExchangeOffer[] = []
  let nextId = 1
  return {
    exchanges: {
      findAll: () => [exchange],
      findById: (id) => (id === 1 ? exchange : null),
      create: (input) => ({ ...input, id: nextId++, offers: [] }),
      updateStatus: () => {},
    },
    assignments: {
      findById:     (id)     => assignments.find(a => a.id === id) ?? null,
      findByUserId: (userId) => assignments.filter(a => a.assignedUserId === userId),
    },
    slots: { findById: (id) => slots.find(s => s.id === id) ?? null },
    users: { findById: () => null },
    offers: {
      findById:                    (id)    => offersList.find(o => o.id === id) ?? null,
      create:                      (input) => { const o = { ...input, id: nextId++ }; offersList.push(o); return o },
      updateStatus:                () => {},
      rejectAllPendingForExchange: () => {},
      rejectAll:                   () => {},
      swapAssignments:             () => {},
    },
  }
}

// Exchange 2: postedByUserId 2 (Bob), open
// Alice (userId 1) → assignments: 6, 11 (libres)
// assignment 2 → Bob

describe('OfferExchange', () => {
  it('creates a pending offer for own assignment on another exchange', () => {
    const uc     = new OfferExchange(makeFakeRepo())
    const result = uc.execute({ exchangeId: 2, assignmentId: 6 }, 1)
    expect(result.status).toBe('pending')
    expect(result.offeringUserId).toBe(1)
    expect(result.offeredAssignmentId).toBe(6)
  })

  it('throws NOT_FOUND when exchange does not exist', () => {
    const uc = new OfferExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 999, assignmentId: 6 }, 1), 'NOT_FOUND')
  })

  it('throws BAD_REQUEST when exchange is not open', () => {
    const repo    = makeFakeRepo()
    const offerUC  = new OfferExchange(repo)
    const acceptUC = new AcceptOffer(repo)
    offerUC.execute({ exchangeId: 3, assignmentId: 6 }, 1)
    const [offer] = repo.exchanges.findById(3)!.offers
    acceptUC.execute({ exchangeId: 3, offerId: offer.id }, 3)
    expectTRPCCode(() => offerUC.execute({ exchangeId: 3, assignmentId: 5 }, 5), 'BAD_REQUEST')
  })

  it('throws FORBIDDEN when offered assignment does not belong to user', () => {
    const uc = new OfferExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 2, assignmentId: 2 }, 1), 'FORBIDDEN')
  })

  it('throws BAD_REQUEST on self-offer (poster tries to offer on own exchange)', () => {
    const uc = new OfferExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 1, assignmentId: 6 }, 1), 'BAD_REQUEST')
  })

  it('throws CONFLICT when user already has a pending offer on the exchange', () => {
    const uc = new OfferExchange(makeFakeRepo())
    uc.execute({ exchangeId: 2, assignmentId: 6 }, 1)
    expectTRPCCode(() => uc.execute({ exchangeId: 2, assignmentId: 11 }, 1), 'CONFLICT')
  })

  it('throws BAD_REQUEST when the posted slot overlaps with offerer\'s existing shift', () => {
    const uc = new OfferExchange(makeOverlapRepoForOffer())
    // Alice offers assignment 3 for exchange 1, but posted slot (08-16) overlaps her slot (12-20)
    expectTRPCCode(() => uc.execute({ exchangeId: 1, assignmentId: 3 }, 1), 'BAD_REQUEST')
  })

  it('allows offer when offered assignment is the only overlap with posted slot', () => {
    // If Alice is offering the conflicting assignment itself, no overlap remains
    const repo = makeOverlapRepoForOffer()
    // assignment 2 IS at slot 2 (12-20) which overlaps, but Alice is offering it away
    // so it should be excluded from the check → no conflict → offer created
    const uc = new OfferExchange(repo)
    const result = uc.execute({ exchangeId: 1, assignmentId: 2 }, 1)
    expect(result.status).toBe('pending')
  })
})

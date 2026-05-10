import { describe, it, expect } from 'vitest'
import { AcceptOffer } from './AcceptOffer'
import { OfferExchange } from '../OfferExchange/OfferExchange'
import { makeFakeRepo, expectTRPCCode } from '../__fixtures__/fakeRepo'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { SectionSlot, ShiftAssignment, ShiftExchange, ExchangeOffer } from '@shift-exchange/types'

type Mutable<T> = { -readonly [K in keyof T]: T[K] }

// Repo where Bob's offered slot (14-22) overlaps with Alice's existing slot (12-20)
function makeOverlapRepoForAccept(): IExchangeRepository {
  const slots: SectionSlot[] = [
    { id: 1, label: 'Alice posted (08-16)', startTime: '2026-01-01T08:00:00Z', endTime: '2026-01-01T16:00:00Z' },
    { id: 2, label: "Alice other (12-20)", startTime: '2026-01-01T12:00:00Z', endTime: '2026-01-01T20:00:00Z' },
    { id: 3, label: "Bob offered (14-22)", startTime: '2026-01-01T14:00:00Z', endTime: '2026-01-01T22:00:00Z' },
  ]
  let assignments: Array<{ id: number; sectionSlotId: number; assignedUserId: number }> = [
    { id: 1, sectionSlotId: 1, assignedUserId: 1 }, // Alice posts
    { id: 2, sectionSlotId: 2, assignedUserId: 1 }, // Alice other – conflicts with Bob's offered slot
    { id: 3, sectionSlotId: 3, assignedUserId: 2 }, // Bob offers
  ]
  const offersList: Mutable<ExchangeOffer>[] = [
    { id: 1, exchangeId: 1, offeredAssignmentId: 3, offeringUserId: 2, status: 'pending' },
  ]
  let exchangeStatus: ShiftExchange['status'] = 'open'
  const getExchange = (): ShiftExchange => ({
    id: 1, postedAssignmentId: 1, postedByUserId: 1, status: exchangeStatus,
    offers: offersList.filter(o => o.exchangeId === 1),
  })
  return {
    exchanges: {
      findAll:      ()        => [getExchange()],
      findById:     (id)      => (id === 1 ? getExchange() : null),
      create:       (input)   => ({ ...input, id: 99, offers: [] }),
      updateStatus: (_, s)    => { exchangeStatus = s },
    },
    assignments: {
      findById:     (id)     => assignments.find(a => a.id === id) ?? null,
      findByUserId: (userId) => assignments.filter(a => a.assignedUserId === userId),
    },
    slots: { findById: (id) => slots.find(s => s.id === id) ?? null },
    users: { findById: () => null },
    offers: {
      findById:                    (id)       => offersList.find(o => o.id === id) ?? null,
      create:                      (input)    => { const o = { ...input, id: 99 }; offersList.push(o); return o },
      updateStatus:                (id, s)    => { const o = offersList.find(x => x.id === id); if (o) o.status = s },
      rejectAllPendingForExchange: ()         => {},
      rejectAll:                   ()         => {},
      swapAssignments:             (idA, idB) => {
        const a = assignments.find(x => x.id === idA)
        const b = assignments.find(x => x.id === idB)
        if (a && b) { const tmp = a.assignedUserId; a.assignedUserId = b.assignedUserId; b.assignedUserId = tmp }
      },
    },
  }
}

// Exchange 1: Alice (userId 1), assignment 1, open
// Offer 1 (seeded): Dave en exchange 2 — distinto exchange

describe('AcceptOffer', () => {
  it('swaps assignments, accepts offer, rejects others, and closes exchange', () => {
    const repo     = makeFakeRepo()
    const offerUC  = new OfferExchange(repo)
    const acceptUC = new AcceptOffer(repo)
    const offer    = offerUC.execute({ exchangeId: 1, assignmentId: 2 }, 2)
    const result   = acceptUC.execute({ exchangeId: 1, offerId: offer.id }, 1)
    expect(result.status).toBe('accepted')
    expect(repo.assignments.findById(1)?.assignedUserId).toBe(2)
    expect(repo.assignments.findById(2)?.assignedUserId).toBe(1)
  })

  it('rejects all other pending offers when one is accepted', () => {
    const repo      = makeFakeRepo()
    const offerUC   = new OfferExchange(repo)
    const acceptUC  = new AcceptOffer(repo)
    const offerBob  = offerUC.execute({ exchangeId: 1, assignmentId: 2 }, 2)
    const offerCarol = offerUC.execute({ exchangeId: 1, assignmentId: 3 }, 3)
    acceptUC.execute({ exchangeId: 1, offerId: offerBob.id }, 1)
    expect(repo.offers.findById(offerCarol.id)?.status).toBe('rejected')
  })

  it('throws NOT_FOUND when exchange does not exist', () => {
    const uc = new AcceptOffer(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 999, offerId: 1 }, 1), 'NOT_FOUND')
  })

  it('throws FORBIDDEN when caller is not the exchange poster', () => {
    const uc = new AcceptOffer(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 1, offerId: 1 }, 2), 'FORBIDDEN')
  })

  it('throws BAD_REQUEST when exchange is already closed', () => {
    const repo     = makeFakeRepo()
    const offerUC  = new OfferExchange(repo)
    const acceptUC = new AcceptOffer(repo)
    const offer    = offerUC.execute({ exchangeId: 1, assignmentId: 2 }, 2)
    acceptUC.execute({ exchangeId: 1, offerId: offer.id }, 1)
    expectTRPCCode(() => acceptUC.execute({ exchangeId: 1, offerId: offer.id }, 1), 'BAD_REQUEST')
  })

  it('throws NOT_FOUND when offer belongs to a different exchange', () => {
    const uc = new AcceptOffer(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 1, offerId: 1 }, 1), 'NOT_FOUND')
  })

  it('throws BAD_REQUEST when the offered slot overlaps with poster\'s existing shift', () => {
    const uc = new AcceptOffer(makeOverlapRepoForAccept())
    // Alice (1) accepts offer 1 from Bob, but Bob's slot (14-22) overlaps Alice's slot (12-20)
    expectTRPCCode(() => uc.execute({ exchangeId: 1, offerId: 1 }, 1), 'BAD_REQUEST')
  })
})

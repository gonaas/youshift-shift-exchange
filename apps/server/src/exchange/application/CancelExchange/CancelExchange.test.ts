import { describe, it, expect } from 'vitest'
import { CancelExchange } from './CancelExchange'
import { OfferExchange } from '../OfferExchange/OfferExchange'
import { makeFakeRepo, expectTRPCCode } from '../__fixtures__/fakeRepo'

// Exchange 1: Alice (userId 1), assignment 1, open

describe('CancelExchange', () => {
  it('cancels an open exchange and rejects all pending offers', () => {
    const repo     = makeFakeRepo()
    const offerUC  = new OfferExchange(repo)
    const cancelUC = new CancelExchange(repo)
    const offer    = offerUC.execute({ exchangeId: 1, assignmentId: 2 }, 2)
    const result   = cancelUC.execute({ exchangeId: 1 }, 1)
    expect(result.status).toBe('cancelled')
    expect(repo.offers.findById(offer.id)?.status).toBe('rejected')
  })

  it('throws NOT_FOUND when exchange does not exist', () => {
    const uc = new CancelExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 999 }, 1), 'NOT_FOUND')
  })

  it('throws FORBIDDEN when caller is not the exchange poster', () => {
    const uc = new CancelExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ exchangeId: 1 }, 2), 'FORBIDDEN')
  })

  it('throws BAD_REQUEST when exchange is already closed', () => {
    const repo     = makeFakeRepo()
    const cancelUC = new CancelExchange(repo)
    cancelUC.execute({ exchangeId: 1 }, 1)
    expectTRPCCode(() => cancelUC.execute({ exchangeId: 1 }, 1), 'BAD_REQUEST')
  })
})

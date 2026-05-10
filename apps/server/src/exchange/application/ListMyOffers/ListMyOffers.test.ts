import { describe, it, expect } from 'vitest'
import { ListMyOffers } from './ListMyOffers'
import { makeFakeRepo } from '../__fixtures__/fakeRepo'

// Exchange 2: Bob posta, Dave (userId 4) tiene 1 oferta pending (offer id 1)
// Alice (userId 1) no tiene ninguna oferta hecha

describe('ListMyOffers', () => {
  it('returns 0 offers for Alice who has made no offers', () => {
    const uc = new ListMyOffers(makeFakeRepo())
    expect(uc.execute(1)).toHaveLength(0)
  })

  it('returns 1 offer for Dave who has a pending offer on exchange 2', () => {
    const uc = new ListMyOffers(makeFakeRepo())
    const results = uc.execute(4)
    expect(results).toHaveLength(1)
    expect(results[0].offer.offeringUserId).toBe(4)
    expect(results[0].offer.status).toBe('pending')
  })

  it('each offer result includes offeredSlot and offeringUser', () => {
    const uc = new ListMyOffers(makeFakeRepo())
    const [result] = uc.execute(4)
    expect(result.offeredSlot).toBeDefined()
    expect(result.offeringUser.id).toBe(4)
  })
})

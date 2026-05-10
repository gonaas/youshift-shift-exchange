import { describe, it, expect } from 'vitest'
import { ListExchanges } from './ListExchanges'
import { makeFakeRepo } from '../__fixtures__/fakeRepo'

// Estado seeded:
// Exchange 1: Alice, assignment 1, open, 0 ofertas
// Exchange 2: Bob, assignment 5, open, 1 oferta (Dave/offer 1)
// Exchange 3: Carol, assignment 9, open, 0 ofertas

describe('ListExchanges', () => {
  it('returns all 3 seeded exchanges', () => {
    const uc = new ListExchanges(makeFakeRepo())
    expect(uc.execute()).toHaveLength(3)
  })

  it('each exchange includes postedSlot and postedByUser', () => {
    const uc = new ListExchanges(makeFakeRepo())
    for (const r of uc.execute()) {
      expect(r.postedSlot).toBeDefined()
      expect(r.postedByUser).toBeDefined()
      expect(Array.isArray(r.offers)).toBe(true)
    }
  })

  it('exchange 2 has 1 pending offer with offeringUser Dave (id=4)', () => {
    const uc = new ListExchanges(makeFakeRepo())
    const ex2 = uc.execute().find(r => r.exchange.id === 2)
    expect(ex2?.offers).toHaveLength(1)
    expect(ex2?.offers[0].offeringUser.id).toBe(4)
    expect(ex2?.offers[0].offeredSlot).toBeDefined()
  })
})

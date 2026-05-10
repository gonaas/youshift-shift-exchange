import { expect } from 'vitest'
import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ShiftExchange, ExchangeOffer, ShiftAssignment } from '@shift-exchange/types'
import {
  seedUsers,
  seedSlots,
  seedAssignments,
  seedExchanges,
  seedOffers,
} from '../../../db/seed'

type Mutable<T> = { -readonly [K in keyof T]: T[K] }

export function makeFakeRepo(): IExchangeRepository {
  const exchanges:   Mutable<ShiftExchange>[]   = seedExchanges.map(e => ({ ...e, offers: [] }))
  const offers:      Mutable<ExchangeOffer>[]   = seedOffers.map(o => ({ ...o }))
  const assignments: Mutable<ShiftAssignment>[] = seedAssignments.map(a => ({ ...a }))
  const slots   = [...seedSlots]
  const users   = [...seedUsers]
  let nextExchangeId = 4
  let nextOfferId    = 2

  return {
    exchanges: {
      findAll: () =>
        exchanges.map(ex => ({
          ...ex,
          offers: offers.filter(o => o.exchangeId === ex.id),
        })),
      findById: (id) => {
        const ex = exchanges.find(e => e.id === id) ?? null
        if (!ex) return null
        return { ...ex, offers: offers.filter(o => o.exchangeId === ex.id) }
      },
      create: (input) => {
        const ex: ShiftExchange = { ...input, id: nextExchangeId++, offers: [] }
        exchanges.push(ex)
        return ex
      },
      updateStatus: (id, status) => {
        const ex = exchanges.find(e => e.id === id)
        if (ex) ex.status = status
      },
    },
    assignments: {
      findById:     (id)     => assignments.find(a => a.id === id) ?? null,
      findByUserId: (userId) => assignments.filter(a => a.assignedUserId === userId),
    },
    slots: {
      findById: (id) => slots.find(s => s.id === id) ?? null,
    },
    users: {
      findById: (id) => users.find(u => u.id === id) ?? null,
    },
    offers: {
      findById: (id) => offers.find(o => o.id === id) ?? null,
      create: (input) => {
        const offer: ExchangeOffer = { ...input, id: nextOfferId++ }
        offers.push(offer)
        return offer
      },
      updateStatus: (id, status) => {
        const o = offers.find(o => o.id === id)
        if (o) o.status = status
      },
      rejectAllPendingForExchange: (exchangeId, exceptId) => {
        offers
          .filter(o => o.exchangeId === exchangeId && o.id !== exceptId && o.status === 'pending')
          .forEach(o => { o.status = 'rejected' })
      },
      rejectAll: (exchangeId) => {
        offers
          .filter(o => o.exchangeId === exchangeId && o.status === 'pending')
          .forEach(o => { o.status = 'rejected' })
      },
      swapAssignments: (idA, idB) => {
        const a = assignments.find(x => x.id === idA)
        const b = assignments.find(x => x.id === idB)
        if (a && b) {
          const tmp = a.assignedUserId
          a.assignedUserId = b.assignedUserId
          b.assignedUserId = tmp
        }
      },
    },
  }
}

export function expectTRPCCode(fn: () => unknown, code: string) {
  try {
    fn()
    expect.fail(`Expected TRPCError(${code}) but did not throw`)
  } catch (e) {
    expect(e).toBeInstanceOf(TRPCError)
    expect((e as TRPCError).code).toBe(code)
  }
}

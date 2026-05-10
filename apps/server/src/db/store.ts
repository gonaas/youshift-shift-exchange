import type {
  User,
  SectionSlot,
  ShiftAssignment,
  ShiftExchange,
  ExchangeOffer,
} from '@shift-exchange/types'
import {
  seedUsers,
  seedSlots,
  seedAssignments,
  seedExchanges,
  seedOffers,
} from './seed'

// ---------------------------------------------------------------------------
// In-memory mutable state
// ---------------------------------------------------------------------------

type Mutable<T> = { -readonly [K in keyof T]: T[K] }

let users: User[] = [...seedUsers]
let slots: SectionSlot[] = [...seedSlots]
let assignments: Mutable<ShiftAssignment>[] = [...seedAssignments]
let exchanges:   Mutable<ShiftExchange>[]   = [...seedExchanges]
let offers:      Mutable<ExchangeOffer>[]   = [...seedOffers]

// Auto-increment counters
let nextExchangeId = 4
let nextOfferId = 6

// ---------------------------------------------------------------------------
// Exported db object — namespaced read/write helpers
// ---------------------------------------------------------------------------

export const db = {
  users: {
    findAll(): User[] {
      return users
    },
    findById(id: number): User | null {
      return users.find((u) => u.id === id) ?? null
    },
  },

  slots: {
    findAll(): SectionSlot[] {
      return slots
    },
    findById(id: number): SectionSlot | null {
      return slots.find((s) => s.id === id) ?? null
    },
  },

  assignments: {
    findAll(): ShiftAssignment[] {
      return assignments
    },
    findById(id: number): ShiftAssignment | null {
      return assignments.find((a) => a.id === id) ?? null
    },
    findByUserId(userId: number): ShiftAssignment[] {
      return assignments.filter((a) => a.assignedUserId === userId)
    },
    /** Swap the assignedUserId between two assignments in place */
    swapAssignments(idA: number, idB: number): void {
      const a = assignments.find((x) => x.id === idA)
      const b = assignments.find((x) => x.id === idB)
      if (!a || !b) throw new Error(`Cannot swap: assignment ${idA} or ${idB} not found`)
      const tmp = a.assignedUserId
      a.assignedUserId = b.assignedUserId
      b.assignedUserId = tmp
    },
  },

  exchanges: {
    findAll(): ShiftExchange[] {
      return exchanges.map((ex) => ({
        ...ex,
        offers: offers.filter((o) => o.exchangeId === ex.id),
      }))
    },
    findById(id: number): ShiftExchange | null {
      const ex = exchanges.find((e) => e.id === id) ?? null
      if (!ex) return null
      return { ...ex, offers: offers.filter((o) => o.exchangeId === ex.id) }
    },
    create(input: Omit<ShiftExchange, 'id' | 'offers'>): ShiftExchange {
      const exchange: ShiftExchange = { ...input, id: nextExchangeId++, offers: [] }
      exchanges.push(exchange)
      return exchange
    },
    updateStatus(id: number, status: ShiftExchange['status']): void {
      const ex = exchanges.find((e) => e.id === id)
      if (ex) ex.status = status
    },
  },

  offers: {
    findAll(): ExchangeOffer[] {
      return offers
    },
    findById(id: number): ExchangeOffer | null {
      return offers.find((o) => o.id === id) ?? null
    },
    create(input: Omit<ExchangeOffer, 'id'>): ExchangeOffer {
      const offer: ExchangeOffer = { ...input, id: nextOfferId++ }
      offers.push(offer)
      return offer
    },
    updateStatus(id: number, status: ExchangeOffer['status']): void {
      const offer = offers.find((o) => o.id === id)
      if (offer) offer.status = status
    },
    rejectAllPendingForExchange(exchangeId: number, exceptOfferId: number): void {
      offers
        .filter((o) => o.exchangeId === exchangeId && o.id !== exceptOfferId && o.status === 'pending')
        .forEach((o) => (o.status = 'rejected'))
    },
    /** Swap the assignedUserId between two assignments via db.assignments */
    swapAssignments(idA: number, idB: number): void {
      db.assignments.swapAssignments(idA, idB)
    },
  },
}

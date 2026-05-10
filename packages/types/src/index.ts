import { z } from 'zod'

// ---------------------------------------------------------------------------
// Core domain interfaces
// ---------------------------------------------------------------------------

export interface User {
  readonly id: number
  readonly name: string
}

export interface SectionSlot {
  readonly id: number
  readonly label: string
  readonly startTime: string
  readonly endTime: string
}

export interface ShiftAssignment {
  readonly id: number
  readonly sectionSlotId: number
  readonly assignedUserId: number
}

export interface ShiftExchange {
  readonly id: number
  readonly postedAssignmentId: number
  readonly postedByUserId: number
  readonly status: 'open' | 'accepted' | 'cancelled'
  readonly offers: ExchangeOffer[]
}

export interface ExchangeOffer {
  readonly id: number
  readonly exchangeId: number
  readonly offeredAssignmentId: number
  readonly offeringUserId: number
  readonly status: 'pending' | 'accepted' | 'rejected'
}

// ---------------------------------------------------------------------------
// Enriched read models (returned by the API)
// ---------------------------------------------------------------------------

export interface SlotWithAssignment {
  readonly slot: SectionSlot
  readonly assignment: ShiftAssignment | null
  readonly assignedUser: User | null
}

export interface OfferWithDetail {
  readonly offer: ExchangeOffer
  readonly offeredSlot: SectionSlot
  readonly offeringUser: User
}

export interface ExchangeWithDetail {
  readonly exchange: ShiftExchange
  readonly postedSlot: SectionSlot
  readonly postedByUser: User
  readonly offers: OfferWithDetail[]
}

// ---------------------------------------------------------------------------
// Zod input schemas — shared between server (validation) and client (forms)
// ---------------------------------------------------------------------------

export const PostExchangeInput = z.object({
  assignmentId: z.number().int().positive(),
})
export type PostExchangeInput = z.infer<typeof PostExchangeInput>

export const OfferExchangeInput = z.object({
  exchangeId: z.number().int().positive(),
  assignmentId: z.number().int().positive(),
})
export type OfferExchangeInput = z.infer<typeof OfferExchangeInput>

export const AcceptOfferInput = z.object({
  exchangeId: z.number().int().positive(),
  offerId: z.number().int().positive(),
})
export type AcceptOfferInput = z.infer<typeof AcceptOfferInput>

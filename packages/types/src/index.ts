import { z } from 'zod'

// ---------------------------------------------------------------------------
// Core domain interfaces
// ---------------------------------------------------------------------------

export interface User {
  id: number
  name: string
}

export interface SectionSlot {
  id: number
  label: string
  startTime: string
  endTime: string
}

export interface ShiftAssignment {
  id: number
  sectionSlotId: number
  assignedUserId: number
}

export interface ShiftExchange {
  id: number
  postedAssignmentId: number
  postedByUserId: number
  status: 'open' | 'accepted' | 'cancelled'
  offers: ExchangeOffer[]
}

export interface ExchangeOffer {
  id: number
  exchangeId: number
  offeredAssignmentId: number
  offeringUserId: number
  status: 'pending' | 'accepted' | 'rejected'
}

// ---------------------------------------------------------------------------
// Enriched read models (returned by the API)
// ---------------------------------------------------------------------------

export interface SlotWithAssignment {
  slot: SectionSlot
  assignment: ShiftAssignment | null
  assignedUser: User | null
}

export interface OfferWithDetail {
  offer: ExchangeOffer
  offeredSlot: SectionSlot
  offeringUser: User
}

export interface ExchangeWithDetail {
  exchange: ShiftExchange
  postedSlot: SectionSlot
  postedByUser: User
  offers: OfferWithDetail[]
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

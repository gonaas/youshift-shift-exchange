import type {
  ShiftExchange,
  ExchangeOffer,
  ShiftAssignment,
  SectionSlot,
  User,
} from '@shift-exchange/types'

export interface IExchangeRepository {
  exchanges: {
    findAll(): ShiftExchange[]
    findById(id: number): ShiftExchange | null
    create(input: Omit<ShiftExchange, 'id' | 'offers'>): ShiftExchange
    updateStatus(id: number, status: ShiftExchange['status']): void
  }
  assignments: {
    findById(id: number): ShiftAssignment | null
    findByUserId(userId: number): ShiftAssignment[]
  }
  slots: {
    findById(id: number): SectionSlot | null
  }
  users: {
    findById(id: number): User | null
  }
  offers: {
    findById(id: number): ExchangeOffer | null
    create(input: Omit<ExchangeOffer, 'id'>): ExchangeOffer
    updateStatus(id: number, status: ExchangeOffer['status']): void
    rejectAllPendingForExchange(exchangeId: number, exceptOfferId: number): void
    rejectAll(exchangeId: number): void
    swapAssignments(idA: number, idB: number): void
  }
}

import type { ShiftExchange, ExchangeOffer } from '@shift-exchange/types'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import { db } from '../../../db/store'

export class InMemoryExchangeRepository implements IExchangeRepository {
  constructor(private store: typeof db) {}

  exchanges = {
    findAll:      () => this.store.exchanges.findAll(),
    findById:     (id: number) => this.store.exchanges.findById(id),
    create:       (input: Omit<ShiftExchange, 'id' | 'offers'>) => this.store.exchanges.create(input),
    updateStatus: (id: number, status: ShiftExchange['status']) =>
      this.store.exchanges.updateStatus(id, status),
  }
  assignments = {
    findById:     (id: number)     => this.store.assignments.findById(id),
    findByUserId: (userId: number) => this.store.assignments.findByUserId(userId),
  }
  slots = {
    findById: (id: number) => this.store.slots.findById(id),
  }
  users = {
    findById: (id: number) => this.store.users.findById(id),
  }
  offers = {
    findById:                    (id: number) => this.store.offers.findById(id),
    create:                      (input: Omit<ExchangeOffer, 'id'>) => this.store.offers.create(input),
    updateStatus:                (id: number, status: ExchangeOffer['status']) =>
      this.store.offers.updateStatus(id, status),
    rejectAllPendingForExchange: (exchangeId: number, exceptOfferId: number) =>
      this.store.offers.rejectAllPendingForExchange(exchangeId, exceptOfferId),
    rejectAll: (exchangeId: number) =>
      this.store.offers.rejectAllPendingForExchange(exchangeId, -1),
    swapAssignments:             (idA: number, idB: number) =>
      this.store.offers.swapAssignments(idA, idB),
  }
}

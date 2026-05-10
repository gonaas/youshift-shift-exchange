import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ShiftExchange, AcceptOfferInput } from '@shift-exchange/types'
import { slotsOverlap } from '../../domain/service/slotsOverlap'

export class AcceptOffer {
  constructor(private repo: IExchangeRepository) {}

  execute(input: AcceptOfferInput, userId: number): ShiftExchange {
    const exchange = this.repo.exchanges.findById(input.exchangeId)
    if (!exchange)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Exchange not found' })
    if (exchange.postedByUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not your exchange' })
    if (exchange.status !== 'open')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Exchange is not open' })
    const offer = this.repo.offers.findById(input.offerId)
    if (!offer || offer.exchangeId !== input.exchangeId)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Offer not found for this exchange' })

    const offeredAssignment = this.repo.assignments.findById(offer.offeredAssignmentId)!
    const offeredSlot = this.repo.slots.findById(offeredAssignment.sectionSlotId)!
    const posterOtherAssignments = this.repo.assignments.findByUserId(userId)
      .filter(a => a.id !== exchange.postedAssignmentId)
    for (const a of posterOtherAssignments) {
      const slot = this.repo.slots.findById(a.sectionSlotId)
      if (slot && slotsOverlap(offeredSlot, slot))
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Shift conflict: the offered shift overlaps with one of your existing shifts' })
    }

    this.repo.offers.swapAssignments(exchange.postedAssignmentId, offer.offeredAssignmentId)
    this.repo.offers.updateStatus(input.offerId, 'accepted')
    this.repo.offers.rejectAllPendingForExchange(input.exchangeId, input.offerId)
    this.repo.exchanges.updateStatus(input.exchangeId, 'accepted')
    return this.repo.exchanges.findById(input.exchangeId)!
  }
}

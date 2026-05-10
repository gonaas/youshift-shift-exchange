import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ExchangeOffer, OfferExchangeInput } from '@shift-exchange/types'
import { slotsOverlap } from '../../domain/service/slotsOverlap'

export class OfferExchange {
  constructor(private repo: IExchangeRepository) {}

  execute(input: OfferExchangeInput, userId: number): ExchangeOffer {
    const exchange = this.repo.exchanges.findById(input.exchangeId)
    if (!exchange)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Exchange not found' })
    if (exchange.status !== 'open')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Exchange is not open' })
    const assignment = this.repo.assignments.findById(input.assignmentId)
    if (!assignment || assignment.assignedUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Assignment not found or not owned by you' })
    if (exchange.postedByUserId === userId)
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot offer on your own exchange' })
    const duplicate = exchange.offers.find(
      o => o.offeringUserId === userId && o.status === 'pending'
    )
    if (duplicate)
      throw new TRPCError({ code: 'CONFLICT', message: 'Already have a pending offer on this exchange' })

    const postedAssignment = this.repo.assignments.findById(exchange.postedAssignmentId)!
    const postedSlot = this.repo.slots.findById(postedAssignment.sectionSlotId)!
    const myOtherAssignments = this.repo.assignments.findByUserId(userId)
      .filter(a => a.id !== input.assignmentId)
    for (const a of myOtherAssignments) {
      const slot = this.repo.slots.findById(a.sectionSlotId)
      if (slot && slotsOverlap(postedSlot, slot))
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Shift conflict: the shift you would receive overlaps with one of your existing shifts' })
    }

    return this.repo.offers.create({
      exchangeId:          input.exchangeId,
      offeredAssignmentId: input.assignmentId,
      offeringUserId:      userId,
      status:              'pending',
    })
  }
}

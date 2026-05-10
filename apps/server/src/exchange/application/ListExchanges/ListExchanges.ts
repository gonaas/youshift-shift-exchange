import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ExchangeWithDetail, OfferWithDetail } from '@shift-exchange/types'

export class ListExchanges {
  constructor(private repo: IExchangeRepository) {}

  execute(): ExchangeWithDetail[] {
    return this.repo.exchanges.findAll().map(exchange => {
      const assignment = this.repo.assignments.findById(exchange.postedAssignmentId)
      if (!assignment)
        throw new TRPCError({ code: 'NOT_FOUND', message: `Assignment ${exchange.postedAssignmentId} not found` })
      const postedSlot = this.repo.slots.findById(assignment.sectionSlotId)
      if (!postedSlot)
        throw new TRPCError({ code: 'NOT_FOUND', message: `Slot ${assignment.sectionSlotId} not found` })
      const postedByUser = this.repo.users.findById(exchange.postedByUserId)
      if (!postedByUser)
        throw new TRPCError({ code: 'NOT_FOUND', message: `User ${exchange.postedByUserId} not found` })

      const offers: OfferWithDetail[] = exchange.offers.map(offer => {
        const offeredAssignment = this.repo.assignments.findById(offer.offeredAssignmentId)
        if (!offeredAssignment)
          throw new TRPCError({ code: 'NOT_FOUND', message: `Assignment ${offer.offeredAssignmentId} not found` })
        const offeredSlot = this.repo.slots.findById(offeredAssignment.sectionSlotId)
        if (!offeredSlot)
          throw new TRPCError({ code: 'NOT_FOUND', message: `Slot ${offeredAssignment.sectionSlotId} not found` })
        const offeringUser = this.repo.users.findById(offer.offeringUserId)
        if (!offeringUser)
          throw new TRPCError({ code: 'NOT_FOUND', message: `User ${offer.offeringUserId} not found` })
        return { offer, offeredSlot, offeringUser }
      })

      return { exchange, postedSlot, postedByUser, offers }
    })
  }
}

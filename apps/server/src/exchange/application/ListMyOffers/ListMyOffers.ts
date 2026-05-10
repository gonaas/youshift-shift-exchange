import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { OfferWithDetail } from '@shift-exchange/types'

export class ListMyOffers {
  constructor(private repo: IExchangeRepository) {}

  execute(userId: number): OfferWithDetail[] {
    return this.repo.exchanges.findAll()
      .flatMap((ex) => ex.offers)
      .filter((offer) => offer.offeringUserId === userId)
      .map((offer) => {
        const assignment = this.repo.assignments.findById(offer.offeredAssignmentId)
        if (!assignment)
          throw new TRPCError({ code: 'NOT_FOUND', message: `Assignment ${offer.offeredAssignmentId} not found` })
        const offeredSlot = this.repo.slots.findById(assignment.sectionSlotId)
        if (!offeredSlot)
          throw new TRPCError({ code: 'NOT_FOUND', message: `Slot ${assignment.sectionSlotId} not found` })
        const offeringUser = this.repo.users.findById(offer.offeringUserId)
        if (!offeringUser)
          throw new TRPCError({ code: 'NOT_FOUND', message: `User ${offer.offeringUserId} not found` })
        return { offer, offeredSlot, offeringUser }
      })
  }
}

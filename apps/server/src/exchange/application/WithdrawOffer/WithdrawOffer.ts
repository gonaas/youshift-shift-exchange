import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'

export class WithdrawOffer {
  constructor(private repo: IExchangeRepository) {}

  execute(input: { offerId: number }, userId: number): void {
    const offer = this.repo.offers.findById(input.offerId)
    if (!offer)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Offer not found' })
    if (offer.offeringUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not your offer' })
    if (offer.status !== 'pending')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Offer is not pending' })
    this.repo.offers.updateStatus(input.offerId, 'rejected')
  }
}

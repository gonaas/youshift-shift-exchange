import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'

export class RejectOffer {
  constructor(private repo: IExchangeRepository) {}

  execute(input: { offerId: number }, userId: number): void {
    const offer = this.repo.offers.findById(input.offerId)
    if (!offer)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Offer not found' })
    const exchange = this.repo.exchanges.findById(offer.exchangeId)
    if (!exchange || exchange.postedByUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not your exchange' })
    if (offer.status !== 'pending')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Offer is not pending' })
    this.repo.offers.updateStatus(input.offerId, 'rejected')
  }
}

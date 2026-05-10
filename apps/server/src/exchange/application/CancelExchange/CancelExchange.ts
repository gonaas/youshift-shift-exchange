import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ShiftExchange } from '@shift-exchange/types'

export class CancelExchange {
  constructor(private repo: IExchangeRepository) {}

  execute(input: { exchangeId: number }, userId: number): ShiftExchange {
    const exchange = this.repo.exchanges.findById(input.exchangeId)
    if (!exchange)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Exchange not found' })
    if (exchange.postedByUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not your exchange' })
    if (exchange.status !== 'open')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Exchange is not open' })
    this.repo.offers.rejectAll(input.exchangeId)
    this.repo.exchanges.updateStatus(input.exchangeId, 'cancelled')
    return this.repo.exchanges.findById(input.exchangeId)!
  }
}

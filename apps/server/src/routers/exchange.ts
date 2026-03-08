import { TRPCError } from '@trpc/server'
import { router, procedure } from '../trpc'
import { db } from '../db/store'
import {
  PostExchangeInput,
  OfferExchangeInput,
  AcceptOfferInput,
} from '@shift-exchange/types'
import type { ExchangeWithDetail } from '@shift-exchange/types'

// db and the enriched types above are imported for you — use them in your implementation.
void db

export const exchangeRouter = router({
  /**
   * LIST all open exchanges enriched with slot/user details.
   *
   * For each exchange you need to:
   *  1. Fetch the posted assignment → its slot → the posting user
   *  2. For each offer: fetch the offered assignment → its slot → the offering user
   *  3. Return ExchangeWithDetail[]
   *
   * Hint: db.exchanges.findAll() already inlines the offers array.
   *
   * TODO: implement this procedure
   */
  list: procedure.query((): ExchangeWithDetail[] => {
    return []
  }),

  /**
   * POST a new exchange listing for one of your own assignments.
   *
   * Validations to add:
   *  - The assignment must exist (throw NOT_FOUND)
   *  - The assignment must belong to ctx.userId (throw FORBIDDEN)
   *  - No open exchange already exists for this assignment (throw CONFLICT)
   *
   * On success: create and return the new exchange via db.exchanges.create()
   *
   * TODO: implement this procedure
   */
  post: procedure.input(PostExchangeInput).mutation(({ input: _input, ctx: _ctx }) => {
    throw new TRPCError({
      code: 'NOT_IMPLEMENTED',
      message: 'exchange.post is not implemented yet',
    })
  }),

  /**
   * OFFER one of your own assignments in response to an open exchange.
   *
   * Validations to add:
   *  - The exchange must exist (throw NOT_FOUND)
   *  - The exchange status must be 'open' (throw BAD_REQUEST)
   *  - The offered assignment must exist and belong to ctx.userId (throw FORBIDDEN)
   *  - The offering user cannot be the one who posted the exchange (throw BAD_REQUEST)
   *  - No pending offer from this user already exists on this exchange (throw CONFLICT)
   *
   * On success: add the offer via db.offers.create() and return it
   *
   * TODO: implement this procedure
   */
  offer: procedure.input(OfferExchangeInput).mutation(({ input: _input, ctx: _ctx }) => {
    throw new TRPCError({
      code: 'NOT_IMPLEMENTED',
      message: 'exchange.offer is not implemented yet',
    })
  }),

  /**
   * ACCEPT one offer on an exchange you posted.
   *
   * Validations to add:
   *  - The exchange must exist (throw NOT_FOUND)
   *  - ctx.userId must be the one who posted the exchange (throw FORBIDDEN)
   *  - The exchange status must still be 'open' (throw BAD_REQUEST)
   *  - The offer must exist and belong to this exchange (throw NOT_FOUND)
   *
   * On success (in order):
   *  1. db.offers.swapAssignments(postedAssignmentId, offeredAssignmentId)
   *  2. db.offers.updateStatus(offerId, 'accepted')
   *  3. db.offers.rejectAllPendingForExchange(exchangeId, offerId)
   *  4. db.exchanges.updateStatus(exchangeId, 'accepted')
   *  5. Return the updated exchange (db.exchanges.findById)
   *
   * TODO: implement this procedure
   */
  accept: procedure.input(AcceptOfferInput).mutation(({ input: _input, ctx: _ctx }) => {
    throw new TRPCError({
      code: 'NOT_IMPLEMENTED',
      message: 'exchange.accept is not implemented yet',
    })
  }),
})

import { z } from 'zod'
import { router, procedure } from '../../../trpc'
import {
  PostExchangeInput,
  OfferExchangeInput,
  AcceptOfferInput,
} from '@shift-exchange/types'
import { db } from '../../../db/store'
import { InMemoryExchangeRepository } from '../persistence/InMemoryExchangeRepository'
import { ListExchanges }  from '../../application/ListExchanges/ListExchanges'
import { PostExchange }   from '../../application/PostExchange/PostExchange'
import { OfferExchange }  from '../../application/OfferExchange/OfferExchange'
import { AcceptOffer }    from '../../application/AcceptOffer/AcceptOffer'
import { ListMyOffers }   from '../../application/ListMyOffers/ListMyOffers'
import { CancelExchange } from '../../application/CancelExchange/CancelExchange'
import { WithdrawOffer }  from '../../application/WithdrawOffer/WithdrawOffer'
import { RejectOffer }    from '../../application/RejectOffer/RejectOffer'

const repo = new InMemoryExchangeRepository(db)

const listExchanges  = new ListExchanges(repo)
const postExchange   = new PostExchange(repo)
const offerExchange  = new OfferExchange(repo)
const acceptOffer    = new AcceptOffer(repo)
const listMyOffers   = new ListMyOffers(repo)
const cancelExchange = new CancelExchange(repo)
const withdrawOffer  = new WithdrawOffer(repo)
const rejectOffer    = new RejectOffer(repo)

export const exchangeRouter = router({
  list:         procedure.query(() =>
    listExchanges.execute()
  ),
  listMyOffers: procedure.query(({ ctx }) =>
    listMyOffers.execute(ctx.userId)
  ),
  post:         procedure.input(PostExchangeInput).mutation(({ input, ctx }) =>
    postExchange.execute(input, ctx.userId)
  ),
  offer:        procedure.input(OfferExchangeInput).mutation(({ input, ctx }) =>
    offerExchange.execute(input, ctx.userId)
  ),
  accept:       procedure.input(AcceptOfferInput).mutation(({ input, ctx }) =>
    acceptOffer.execute(input, ctx.userId)
  ),
  cancel:         procedure.input(z.object({ exchangeId: z.number() })).mutation(({ input, ctx }) =>
    cancelExchange.execute(input, ctx.userId)
  ),
  withdrawOffer:  procedure.input(z.object({ offerId: z.number() })).mutation(({ input, ctx }) =>
    withdrawOffer.execute(input, ctx.userId)
  ),
  rejectOffer:    procedure.input(z.object({ offerId: z.number() })).mutation(({ input, ctx }) =>
    rejectOffer.execute(input, ctx.userId)
  ),
})

import { router } from './trpc'
import { usersRouter } from './user/infrastructure/users'
import { shiftsRouter } from './shift/infrastructure/http/router'
import { exchangeRouter } from './exchange/infrastructure/http/router'

export const appRouter = router({
  users: usersRouter,
  shifts: shiftsRouter,
  exchange: exchangeRouter,
})

export type AppRouter = typeof appRouter

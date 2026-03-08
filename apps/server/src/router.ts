import { router } from './trpc'
import { usersRouter } from './routers/users'
import { shiftsRouter } from './routers/shifts'
import { exchangeRouter } from './routers/exchange'

export const appRouter = router({
  users: usersRouter,
  shifts: shiftsRouter,
  exchange: exchangeRouter,
})

export type AppRouter = typeof appRouter

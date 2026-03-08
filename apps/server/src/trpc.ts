import { initTRPC } from '@trpc/server'
import superjson from 'superjson'

export const CURRENT_USER_ID = 1 // Alice — no auth in this assignment

export function createContext() {
  return { userId: CURRENT_USER_ID }
}

export type Context = ReturnType<typeof createContext>

const t = initTRPC.context<Context>().create({ transformer: superjson })

export const router = t.router
export const procedure = t.procedure

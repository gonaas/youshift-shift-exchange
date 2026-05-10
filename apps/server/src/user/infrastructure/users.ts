import { router, procedure } from '../../trpc'
import { db } from '../../db/store'

export const usersRouter = router({
  /** Returns all users. Useful for rendering names in the UI. */
  list: procedure.query(() => db.users.findAll()),
})

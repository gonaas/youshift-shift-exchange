import { router, procedure } from '../../../trpc'
import { db } from '../../../db/store'
import { InMemoryShiftRepository } from '../persistence/InMemoryShiftRepository'
import { ListSlots }         from '../../application/ListSlots/ListSlots'
import { ListMyAssignments } from '../../application/ListMyAssignments/ListMyAssignments'

const repo = new InMemoryShiftRepository(db)

const listSlots         = new ListSlots(repo)
const listMyAssignments = new ListMyAssignments(repo)

export const shiftsRouter = router({
  list: procedure.query(() =>
    listSlots.execute()
  ),
  listMyAssignments: procedure.query(({ ctx }) =>
    listMyAssignments.execute(ctx.userId)
  ),
})

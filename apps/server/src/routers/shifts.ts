import { router, procedure } from '../trpc'
import { db } from '../db/store'
import type { SlotWithAssignment } from '@shift-exchange/types'

export const shiftsRouter = router({
  /**
   * Returns all section slots enriched with their current assignment and assigned user.
   * Used by the Schedule page to render the full shift calendar.
   */
  list: procedure.query((): SlotWithAssignment[] => {
    const slots = db.slots.findAll()
    return slots.map((slot) => {
      const assignment = db.assignments.findAll().find((a) => a.sectionSlotId === slot.id) ?? null
      const assignedUser = assignment ? db.users.findById(assignment.assignedUserId) : null
      return { slot, assignment, assignedUser }
    })
  }),

  /**
   * Returns only the slots assigned to the currently logged-in user (ctx.userId).
   * Used when a user wants to offer one of their own shifts in an exchange.
   */
  listMyAssignments: procedure.query(({ ctx }): SlotWithAssignment[] => {
    const myAssignments = db.assignments.findByUserId(ctx.userId)
    return myAssignments.map((assignment) => {
      const slot = db.slots.findById(assignment.sectionSlotId)!
      return { slot, assignment, assignedUser: db.users.findById(ctx.userId) }
    })
  }),
})

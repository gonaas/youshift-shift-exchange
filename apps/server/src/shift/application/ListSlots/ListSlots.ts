import type { IShiftRepository } from '../../domain/IShiftRepository'
import type { SlotWithAssignment } from '@shift-exchange/types'

export class ListSlots {
  constructor(private repo: IShiftRepository) {}

  execute(): SlotWithAssignment[] {
    const assignments = this.repo.assignments.findAll()
    return this.repo.slots.findAll().map((slot) => {
      const assignment = assignments.find((a) => a.sectionSlotId === slot.id) ?? null
      const assignedUser = assignment ? this.repo.users.findById(assignment.assignedUserId) : null
      return { slot, assignment, assignedUser }
    })
  }
}

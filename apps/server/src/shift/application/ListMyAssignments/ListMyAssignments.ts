import type { IShiftRepository } from '../../domain/IShiftRepository'
import type { SlotWithAssignment } from '@shift-exchange/types'

export class ListMyAssignments {
  constructor(private repo: IShiftRepository) {}

  execute(userId: number): SlotWithAssignment[] {
    const assignedUser = this.repo.users.findById(userId)
    return this.repo.assignments.findByUserId(userId).map((assignment) => ({
      slot: this.repo.slots.findById(assignment.sectionSlotId)!,
      assignment,
      assignedUser,
    }))
  }
}

import type { SectionSlot, ShiftAssignment, User } from '@shift-exchange/types'

export interface IShiftRepository {
  slots: {
    findAll(): SectionSlot[]
    findById(id: number): SectionSlot | null
  }
  assignments: {
    findAll(): ShiftAssignment[]
    findByUserId(userId: number): ShiftAssignment[]
  }
  users: {
    findById(id: number): User | null
  }
}

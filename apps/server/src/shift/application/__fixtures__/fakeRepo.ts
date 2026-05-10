import type { IShiftRepository } from '../../domain/IShiftRepository'
import { seedUsers, seedSlots, seedAssignments } from '../../../db/seed'

export function makeFakeRepo(): IShiftRepository {
  const slots       = [...seedSlots]
  const assignments = [...seedAssignments]
  const users       = [...seedUsers]

  return {
    slots: {
      findAll:  () => slots,
      findById: (id) => slots.find((s) => s.id === id) ?? null,
    },
    assignments: {
      findAll:      () => assignments,
      findByUserId: (userId) => assignments.filter((a) => a.assignedUserId === userId),
    },
    users: {
      findById: (id) => users.find((u) => u.id === id) ?? null,
    },
  }
}

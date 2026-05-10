import { describe, it, expect } from 'vitest'
import { ListSlots } from './ListSlots'
import { makeFakeRepo } from '../__fixtures__/fakeRepo'

// 18 slots (6 días × 3 turnos), 18 assignments round-robin usuarios 1–5
// Slot 1 → Alice (1), Slot 6 → Alice (1), Slot 2 → Bob (2), etc.

describe('ListSlots', () => {
  it('returns all 18 seeded slots', () => {
    const uc = new ListSlots(makeFakeRepo())
    expect(uc.execute()).toHaveLength(18)
  })

  it('each result has slot, assignment, and assignedUser defined', () => {
    const uc = new ListSlots(makeFakeRepo())
    for (const r of uc.execute()) {
      expect(r.slot).toBeDefined()
      expect(r.assignment).not.toBeNull()
      expect(r.assignedUser).not.toBeNull()
    }
  })

  it('slot 1 is assigned to Alice (userId 1)', () => {
    const uc = new ListSlots(makeFakeRepo())
    const first = uc.execute().find((r) => r.slot.id === 1)
    expect(first?.assignment?.assignedUserId).toBe(1)
    expect(first?.assignedUser?.name).toBe('Alice')
  })

  it('slot 6 is also assigned to Alice (round-robin wraps at 5)', () => {
    const uc = new ListSlots(makeFakeRepo())
    const sixth = uc.execute().find((r) => r.slot.id === 6)
    expect(sixth?.assignment?.assignedUserId).toBe(1)
  })
})

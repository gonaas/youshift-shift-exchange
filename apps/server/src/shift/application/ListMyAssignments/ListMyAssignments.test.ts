import { describe, it, expect } from 'vitest'
import { ListMyAssignments } from './ListMyAssignments'
import { makeFakeRepo } from '../__fixtures__/fakeRepo'

// Alice (1): slots 1, 6, 11, 16 → 4 assignments
// Bob (2): slots 2, 7, 12, 17 → 4 assignments
// Carol (3): slots 3, 8, 13, 18 → 4 assignments
// Dave (4): slots 4, 9, 14 → 3 assignments
// Eve (5): slots 5, 10, 15 → 3 assignments

describe('ListMyAssignments', () => {
  it('returns 4 assignments for Alice (userId 1)', () => {
    const uc = new ListMyAssignments(makeFakeRepo())
    expect(uc.execute(1)).toHaveLength(4)
  })

  it('returns 3 assignments for Dave (userId 4)', () => {
    const uc = new ListMyAssignments(makeFakeRepo())
    expect(uc.execute(4)).toHaveLength(3)
  })

  it('each result has assignedUser matching the requested userId', () => {
    const uc = new ListMyAssignments(makeFakeRepo())
    for (const r of uc.execute(2)) {
      expect(r.assignedUser?.id).toBe(2)
      expect(r.slot).toBeDefined()
      expect(r.assignment).toBeDefined()
    }
  })

  it('all assignments in results belong to userId 1', () => {
    const uc = new ListMyAssignments(makeFakeRepo())
    const results = uc.execute(1)
    expect(results.every((r) => r.assignment?.assignedUserId === 1)).toBe(true)
  })
})

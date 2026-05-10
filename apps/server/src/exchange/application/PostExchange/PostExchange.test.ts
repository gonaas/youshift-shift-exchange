import { describe, it, expect } from 'vitest'
import { PostExchange } from './PostExchange'
import { makeFakeRepo, expectTRPCCode } from '../__fixtures__/fakeRepo'

// Alice (userId 1) → assignments: 1 (ya en exchange abierto), 6, 11, 16
// assignment 2 → Bob (userId 2)

describe('PostExchange', () => {
  it('creates an open exchange for own free assignment', () => {
    const uc     = new PostExchange(makeFakeRepo())
    const result = uc.execute({ assignmentId: 6 }, 1)
    expect(result.status).toBe('open')
    expect(result.postedByUserId).toBe(1)
    expect(result.postedAssignmentId).toBe(6)
  })

  it('throws NOT_FOUND when assignment does not exist', () => {
    const uc = new PostExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ assignmentId: 999 }, 1), 'NOT_FOUND')
  })

  it('throws FORBIDDEN when assignment belongs to another user', () => {
    const uc = new PostExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ assignmentId: 2 }, 1), 'FORBIDDEN')
  })

  it('throws CONFLICT when assignment is already in an open exchange', () => {
    const uc = new PostExchange(makeFakeRepo())
    expectTRPCCode(() => uc.execute({ assignmentId: 1 }, 1), 'CONFLICT')
  })
})

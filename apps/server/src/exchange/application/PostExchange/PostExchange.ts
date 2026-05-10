import { TRPCError } from '@trpc/server'
import type { IExchangeRepository } from '../../domain/ports/IExchangeRepository'
import type { ShiftExchange, PostExchangeInput } from '@shift-exchange/types'

export class PostExchange {
  constructor(private repo: IExchangeRepository) {}

  execute(input: PostExchangeInput, userId: number): ShiftExchange {
    const assignment = this.repo.assignments.findById(input.assignmentId)
    if (!assignment)
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Assignment not found' })
    if (assignment.assignedUserId !== userId)
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not your assignment' })
    const conflict = this.repo.exchanges.findAll().find(
      e => e.postedAssignmentId === input.assignmentId && e.status === 'open'
    )
    if (conflict)
      throw new TRPCError({ code: 'CONFLICT', message: 'Open exchange already exists for this assignment' })
    return this.repo.exchanges.create({
      postedAssignmentId: input.assignmentId,
      postedByUserId:     userId,
      status:             'open',
    })
  }
}

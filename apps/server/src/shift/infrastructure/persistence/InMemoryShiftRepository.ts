import type { IShiftRepository } from '../../domain/IShiftRepository'
import { db } from '../../../db/store'

export class InMemoryShiftRepository implements IShiftRepository {
  constructor(private store: typeof db) {}

  slots = {
    findAll:  () => this.store.slots.findAll(),
    findById: (id: number) => this.store.slots.findById(id),
  }
  assignments = {
    findAll:      () => this.store.assignments.findAll(),
    findByUserId: (userId: number) => this.store.assignments.findByUserId(userId),
  }
  users = {
    findById: (id: number) => this.store.users.findById(id),
  }
}

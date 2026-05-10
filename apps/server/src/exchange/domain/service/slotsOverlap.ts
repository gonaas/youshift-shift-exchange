import type { SectionSlot } from '@shift-exchange/types'

export function slotsOverlap(a: SectionSlot, b: SectionSlot): boolean {
  return new Date(a.startTime) < new Date(b.endTime) &&
         new Date(b.startTime) < new Date(a.endTime)
}

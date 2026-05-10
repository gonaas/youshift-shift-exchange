import { useState } from 'react'
import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, type FilterTab, type ShiftType } from '../domain/constants'
import {
  filterByWeek,
  getShiftType,
  weekLabel,
} from '../../shared/date/utils'

export function useScheduleFilters(
  allSlots: SlotWithAssignment[],
  exchanges: ExchangeWithDetail[],
) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')
  const [weekOffset,   setWeekOffset]   = useState(0)
  const [typeFilter,   setTypeFilter]   = useState<Set<ShiftType>>(
    new Set<ShiftType>(['morning', 'afternoon', 'night']),
  )

  function toggleType(t: ShiftType) {
    setTypeFilter(prev => {
      const next = new Set(prev)
      if (next.has(t)) { next.delete(t) } else { next.add(t) }
      return next
    })
  }

  function shiftWeek(delta: number) {
    setWeekOffset(prev => prev + delta)
  }

  const weekSlots  = filterByWeek(allSlots, weekOffset)
  const typedSlots = weekSlots.filter(s => typeFilter.has(getShiftType(s.slot.label)))

  const filteredSlots =
    activeFilter === 'mine'
      ? typedSlots.filter(s => s.assignment?.assignedUserId === CURRENT_USER_ID)
      : activeFilter === 'exchange'
        ? typedSlots.filter(s =>
            exchanges.some(e => e.exchange.postedAssignmentId === s.assignment?.id),
          )
        : typedSlots

  const counts = {
    total:    allSlots.length,
    mine:     allSlots.filter(s => s.assignment?.assignedUserId === CURRENT_USER_ID).length,
    exchange: exchanges.filter(e => e.exchange.status === 'open').length,
  }

  return {
    activeFilter,
    setActiveFilter,
    weekOffset,
    shiftWeek,
    typeFilter,
    toggleType,
    counts,
    label: weekLabel(weekOffset),
    filteredSlots,
  }
}

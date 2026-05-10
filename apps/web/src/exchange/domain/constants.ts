import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import type { ShiftType } from '../../shared/date/utils'

export const CURRENT_USER_ID = 1

export type { ShiftType }
export type FilterTab = 'all' | 'mine' | 'exchange'
export type PanelTab  = 'all' | 'my-posts' | 'my-offers'

export type SelectedCell = {
  assignmentId: number
  isOwn: boolean
  exchange: ExchangeWithDetail | undefined
  slotId: number
  item: SlotWithAssignment
}

export type RowConfigEntry = {
  bar: string
  isDashed: boolean
  letter: string
  label: string
  badgeClass: string
}

export const ROW_CONFIG: Record<ShiftType, RowConfigEntry> = {
  morning:   { bar: 'bg-amber-400',      isDashed: false, letter: 'M', label: 'MOR', badgeClass: 'bg-amber-100 text-amber-700'   },
  afternoon: { bar: 'bg-sky-400',        isDashed: false, letter: 'T', label: 'AFT', badgeClass: 'bg-sky-100 text-sky-700'       },
  night:     { bar: 'border-indigo-500', isDashed: true,  letter: 'N', label: 'NGT', badgeClass: 'bg-indigo-100 text-indigo-700' },
}

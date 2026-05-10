import type React from 'react'
import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, ROW_CONFIG, type ShiftType, type SelectedCell } from '../domain/constants'
import {
  getShiftType,
  formatTime,
  weekDates,
  isToday,
  pendingOfferCount,
  findExchangeForAssignment,
} from '../../shared/date/utils'

// ── Constants ─────────────────────────────────────────

const SHIFT_TYPES: ShiftType[] = ['morning', 'afternoon', 'night']
const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

// ── Cell ─────────────────────────────────────────────

interface CellProps {
  item: SlotWithAssignment
  exchanges: ExchangeWithDetail[]
  onCellClick: (payload: SelectedCell) => void
  isSelected: boolean
  isPreview?: boolean
  isHighlighted?: boolean
}

function Cell({ item, exchanges, onCellClick, isSelected, isPreview, isHighlighted }: CellProps) {
  const { assignment, assignedUser } = item
  const isOwn      = assignment?.assignedUserId === CURRENT_USER_ID
  const exchange   = assignment ? findExchangeForAssignment(exchanges, assignment.id) : undefined
  const isPosted   = exchange !== undefined
  const offerCnt   = exchange ? pendingOfferCount(exchange) : 0
  const canPost    = isOwn && !isPosted && assignment !== null
  const hasMyOffer = exchange?.offers.some(
    o => o.offer.offeringUserId === CURRENT_USER_ID && o.offer.status === 'pending',
  ) ?? false

  function handleClick() {
    if (!assignment) return
    onCellClick({
      assignmentId: assignment.id,
      isOwn,
      exchange,
      slotId: item.slot.id,
      item,
    })
  }

  let statusBadge: React.ReactNode = null
  if (isPreview) {
    statusBadge = <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-100 text-amber-700 font-semibold">Preview</span>
  } else if (hasMyOffer) {
    statusBadge = <span className="px-1.5 py-0.5 rounded text-[9px] bg-violet-100 text-violet-700 font-semibold">Offered ✓</span>
  } else if (isPosted && offerCnt > 0) {
    statusBadge = <span className="px-1.5 py-0.5 rounded text-[9px] bg-green-100 text-green-700 font-medium">{offerCnt} {offerCnt === 1 ? 'offer' : 'offers'}</span>
  } else if (isPosted) {
    statusBadge = <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-100 text-amber-700 font-medium">Exchange</span>
  } else if (canPost) {
    statusBadge = <span className="text-[9px] text-blue-500 uppercase tracking-wide">Post →</span>
  }

  return (
    <div
      onClick={handleClick}
      className={`rounded-lg border px-1.5 py-2 flex flex-col items-center h-[88px] transition-colors cursor-pointer ${
        isPreview
          ? 'ring-2 ring-amber-400 ring-offset-1'
          : isSelected
          ? 'ring-2 ring-blue-500 ring-offset-1'
          : isHighlighted
          ? 'ring-2 ring-green-400 ring-offset-1'
          : ''
      } ${
        hasMyOffer
          ? 'border-violet-300 bg-violet-50 hover:border-violet-400 hover:bg-violet-100'
          : isOwn
          ? 'border-blue-300 bg-blue-50 hover:border-blue-400 hover:bg-blue-100'
          : 'border-gray-100 bg-white hover:border-gray-300 hover:bg-gray-50'
      }`}
    >
      {/* Avatar initial */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
        isOwn ? 'bg-blue-200 text-blue-700' : 'bg-gray-200 text-gray-600'
      }`}>
        {assignedUser?.name[0] ?? '?'}
      </div>

      {/* First name */}
      <span className="text-[11px] font-medium text-gray-700 truncate w-full text-center leading-tight mt-0.5">
        {assignedUser?.name.split(' ')[0] ?? '—'}
      </span>

      {/* Fixed zone: "You" label or empty spacer */}
      <div className="h-[14px] flex items-center">
        {isOwn && <span className="text-[10px] text-blue-600 font-semibold leading-none">You</span>}
      </div>

      {/* Fixed zone: status badge or empty spacer */}
      <div className="h-[18px] flex items-center">
        {statusBadge}
      </div>
    </div>
  )
}

// ── CalendarGrid ──────────────────────────────────────

interface CalendarGridProps {
  allSlots: SlotWithAssignment[]
  previewSlotsPool?: SlotWithAssignment[]
  exchanges: ExchangeWithDetail[]
  weekOffset: number
  typeFilter: Set<ShiftType>
  onCellClick: (payload: SelectedCell) => void
  selectedAssignmentId: number | null
  previewSwap?: { idA: number; idB: number } | null
  highlightedAssignmentId?: number | null
}

export function CalendarGrid({ allSlots, previewSlotsPool, exchanges, weekOffset, typeFilter, onCellClick, selectedAssignmentId, previewSwap, highlightedAssignmentId }: CalendarGridProps) {
  const days = weekDates(weekOffset)

  // Compute display slots, swapping two assignments when in preview mode
  let displaySlots = allSlots
  if (previewSwap) {
    const { idA, idB } = previewSwap
    const pool = previewSlotsPool ?? allSlots
    const sA = pool.find(s => s.assignment?.id === idA)
    const sB = pool.find(s => s.assignment?.id === idB)
    if (sA && sB) {
      displaySlots = allSlots.map(s => {
        if (s.assignment?.id === idA)
          return { ...s, assignedUser: sB.assignedUser, assignment: { ...s.assignment!, assignedUserId: sB.assignment!.assignedUserId } }
        if (s.assignment?.id === idB)
          return { ...s, assignedUser: sA.assignedUser, assignment: { ...s.assignment!, assignedUserId: sA.assignment!.assignedUserId } }
        return s
      })
    }
  }

  // Build lookup: dayKey → shiftType → SlotWithAssignment
  const lookup = new Map<string, Map<ShiftType, SlotWithAssignment>>()
  for (const item of displaySlots) {
    const dayKey = item.slot.startTime.slice(0, 10)
    const type   = getShiftType(item.slot.label)
    if (!lookup.has(dayKey)) lookup.set(dayKey, new Map())
    lookup.get(dayKey)!.set(type, item)
  }

  // Derive time range per type from first match
  const typeRange = new Map<ShiftType, string>()
  for (const item of allSlots) {
    const type = getShiftType(item.slot.label)
    if (!typeRange.has(type)) {
      typeRange.set(type, `${formatTime(item.slot.startTime)}–${formatTime(item.slot.endTime)}`)
    }
  }

  const visibleTypes = SHIFT_TYPES.filter(t => typeFilter.has(t))

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      {previewSwap && (
        <div className="px-3 py-1.5 text-xs font-medium bg-amber-50 border-b border-amber-200 text-amber-700 rounded-t-xl">
          Preview — how the schedule would look after the swap
        </div>
      )}
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="w-[130px] px-3 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Shifts
            </th>
            {days.map((day, i) => {
              const date  = new Date(day + 'T12:00:00')
              const num   = date.getDate()
              const today = isToday(day)
              return (
                <th
                  key={day}
                  className={`px-1 py-3 text-center min-w-[88px] ${today ? 'bg-blue-50' : ''}`}
                >
                  <div className={`text-[11px] font-semibold uppercase tracking-wide ${
                    today ? 'text-blue-500' : 'text-gray-400'
                  }`}>
                    {DAY_LABELS[i]}
                  </div>
                  <div className={`text-xl font-bold leading-tight ${
                    today ? 'text-blue-600' : 'text-gray-800'
                  }`}>
                    {num}
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>

        <tbody>
          {visibleTypes.map(type => {
            const cfg = ROW_CONFIG[type]
            return (
              <tr key={type} className="border-b border-gray-50 last:border-0">
                {/* Row header */}
                <td className="px-3 py-3 w-[130px] align-middle">
                  <div className="flex items-start gap-2">
                    {cfg.isDashed
                      ? <div className="w-1 h-10 rounded-sm border-2 border-dashed border-indigo-500 shrink-0 mt-0.5" />
                      : <div className={`w-1 h-10 rounded-full shrink-0 mt-0.5 ${cfg.bar}`} />
                    }
                    <div>
                      <p className="text-xs font-semibold text-gray-700">
                        {type === 'morning' ? 'Morning' : type === 'afternoon' ? 'Afternoon' : 'Night'}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 tabular-nums">
                        {typeRange.get(type) ?? '–'}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Cells */}
                {days.map(day => {
                  const item  = lookup.get(day)?.get(type)
                  const today = isToday(day)
                  return (
                    <td key={day} className={`px-1.5 py-2 align-top ${today ? 'bg-blue-50/40' : ''}`}>
                      {item ? (
                        <Cell
                          item={item}
                          exchanges={exchanges}
                          onCellClick={onCellClick}
                          isSelected={item.assignment?.id === selectedAssignmentId}
                          isPreview={previewSwap != null && (item.assignment?.id === previewSwap.idA || item.assignment?.id === previewSwap.idB)}
                          isHighlighted={highlightedAssignmentId != null && item.assignment?.id === highlightedAssignmentId}
                        />
                      ) : (
                        <div className="flex items-center justify-center min-h-[72px]">
                          <span className="text-gray-200 text-sm">—</span>
                        </div>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

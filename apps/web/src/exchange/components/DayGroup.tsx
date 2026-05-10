import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, ROW_CONFIG } from '../domain/constants'
import {
  getShiftType,
  formatTime,
  parseDayParts,
  isToday,
  pendingOfferCount,
  findExchangeForAssignment,
} from '../../shared/date/utils'

// ── ShiftRow (helper privado) ─────────────────────────

interface ShiftRowProps {
  item: SlotWithAssignment
  isOwn: boolean
  exchange: ExchangeWithDetail | undefined
  onPostClick: () => void
}

function ShiftRow({ item, isOwn, exchange, onPostClick }: ShiftRowProps) {
  const cfg      = ROW_CONFIG[getShiftType(item.slot.label)]
  const isPosted = exchange !== undefined
  const offerCnt = exchange ? pendingOfferCount(exchange) : 0

  const rowBg = isOwn
    ? 'bg-blue-50 border border-blue-200'
    : 'bg-white border border-gray-100'

  return (
    <div className={`flex items-center gap-3 rounded-lg px-3 py-2 ${rowBg}`}>
      {cfg.isDashed
        ? <div className="w-1 h-8 rounded-sm border-2 border-dashed border-indigo-500 shrink-0" />
        : <div className={`w-1 h-8 rounded-full shrink-0 ${cfg.bar}`} />
      }

      <span className="text-xs font-bold w-4 text-center text-gray-600">{cfg.letter}</span>
      <span className="text-xs text-gray-400 hidden sm:inline">· {cfg.label}</span>

      <span className="text-xs text-gray-500 tabular-nums shrink-0">
        {formatTime(item.slot.startTime)} → {formatTime(item.slot.endTime)}
      </span>

      <span className={`text-sm flex-1 truncate ${isOwn && isPosted ? 'line-through text-gray-400' : 'text-gray-700'}`}>
        {item.assignedUser?.name ?? '— unassigned —'}
      </span>

      {isOwn && !isPosted && (
        <button
          onClick={onPostClick}
          className="ml-auto text-xs text-blue-600 hover:underline whitespace-nowrap shrink-0"
        >
          Post to exchange →
        </button>
      )}
      {isOwn && isPosted && (
        <div className="ml-auto flex items-center gap-1 shrink-0">
          <span className="text-xs text-blue-700 underline underline-offset-1 uppercase tracking-wide">
            Posted
          </span>
          {offerCnt > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-100 text-blue-700 font-medium">
              {offerCnt} offer{offerCnt !== 1 ? 's' : ''} →
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// ── DayGroup ─────────────────────────────────────────

interface DayGroupProps {
  dateKey: string
  items: SlotWithAssignment[]
  exchanges: ExchangeWithDetail[]
  onPostClick: (assignmentId: number) => void
}

export function DayGroup({ dateKey, items, exchanges, onPostClick }: DayGroupProps) {
  const { day, month, weekday } = parseDayParts(dateKey)
  const today = isToday(dateKey)

  return (
    <div className="flex gap-4 mb-6">
      <div className="w-16 shrink-0 flex flex-col items-center pt-1">
        <span className={`text-3xl font-bold leading-none ${today ? 'text-blue-600' : 'text-gray-800'}`}>
          {day}
        </span>
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mt-0.5">{month}</span>
        <span className="text-[11px] text-gray-500 capitalize text-center">{weekday}</span>
        {today && (
          <span className="mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-600 text-white uppercase tracking-wide">
            Today
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-1">
        {items.map(item => {
          const isOwn    = item.assignment?.assignedUserId === CURRENT_USER_ID
          const exchange = item.assignment
            ? findExchangeForAssignment(exchanges, item.assignment.id)
            : undefined
          return (
            <ShiftRow
              key={item.slot.id}
              item={item}
              isOwn={isOwn}
              exchange={exchange}
              onPostClick={() => { if (item.assignment) onPostClick(item.assignment.id) }}
            />
          )
        })}
      </div>
    </div>
  )
}

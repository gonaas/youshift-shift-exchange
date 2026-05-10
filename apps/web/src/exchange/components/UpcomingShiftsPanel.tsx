import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, ROW_CONFIG } from '../domain/constants'
import { getShiftType, formatTime, formatDateShort, pendingOfferCount } from '../../shared/date/utils'

interface UpcomingShiftsPanelProps {
  mySlots: SlotWithAssignment[]
  exchanges: ExchangeWithDetail[]
  isLoading: boolean
  onSelectExchange: (exchange: ExchangeWithDetail) => void
}

export function UpcomingShiftsPanel({ mySlots, exchanges, isLoading, onSelectExchange }: UpcomingShiftsPanelProps) {
  const sorted = mySlots
    .filter(s => s.assignment !== null)
    .sort((a, b) => a.slot.startTime.localeCompare(b.slot.startTime))
    .slice(0, 3)

  const receivedOffers = exchanges.filter(
    e =>
      e.exchange.postedByUserId === CURRENT_USER_ID &&
      e.exchange.status === 'open' &&
      e.offers.some(o => o.offer.status === 'pending'),
  )

  return (
    <div className="w-64 shrink-0 sticky top-4 self-start">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

        {/* ── Upcoming shifts ── */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Upcoming shifts</h2>
        </div>

        <div className="px-4 pb-3">
          {isLoading && (
            <div className="animate-pulse space-y-3 py-3">
              {[0, 1, 2].map(i => (
                <div key={i} className="flex items-center gap-3 py-1">
                  <div className="w-1 h-7 rounded-full bg-gray-200" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 w-3/4 rounded bg-gray-200" />
                    <div className="h-2.5 w-1/2 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && sorted.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4">
              No upcoming shifts
            </p>
          )}

          {!isLoading && sorted.length > 0 && (
            <div className="divide-y divide-gray-50">
              {sorted.map(s => {
                const cfg = ROW_CONFIG[getShiftType(s.slot.label)]
                return (
                  <div key={s.slot.id} className="flex items-center gap-2.5 py-2.5">
                    {cfg.isDashed
                      ? <div className="w-1 h-7 rounded-sm border-2 border-dashed border-indigo-500 shrink-0" />
                      : <div className={`w-1 h-7 rounded-full shrink-0 ${cfg.bar}`} />
                    }
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{s.slot.label}</p>
                      <p className="text-[11px] text-gray-500">{formatDateShort(s.slot.startTime)}</p>
                      <p className="text-[11px] text-gray-400 tabular-nums">
                        {formatTime(s.slot.startTime)} – {formatTime(s.slot.endTime)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* ── My received offers ── */}
        <div className="border-t border-gray-100">
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">My received offers</h2>
            {receivedOffers.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                {receivedOffers.reduce((acc, e) => acc + pendingOfferCount(e), 0)}
              </span>
            )}
          </div>

          <div className="px-4 pb-4">
            {isLoading && (
              <div className="animate-pulse space-y-2 py-1">
                {[0, 1].map(i => (
                  <div key={i} className="flex items-center gap-2.5 py-1">
                    <div className="w-1 h-7 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-1">
                      <div className="h-3 w-3/4 rounded bg-gray-200" />
                      <div className="h-2.5 w-1/2 rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoading && receivedOffers.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-3">
                No pending offers
              </p>
            )}

            {!isLoading && receivedOffers.length > 0 && (
              <div className="divide-y divide-gray-50">
                {receivedOffers.map(detail => {
                  const cfg = ROW_CONFIG[getShiftType(detail.postedSlot.label)]
                  const pending = detail.offers.filter(o => o.offer.status === 'pending')
                  const firstOfferor = pending[0]?.offeringUser.name ?? ''
                  const extra = pending.length - 1

                  return (
                    <button
                      key={detail.exchange.id}
                      onClick={() => onSelectExchange(detail)}
                      className="w-full flex items-start gap-2.5 py-2.5 text-left hover:bg-gray-50 rounded transition-colors"
                    >
                      {cfg.isDashed
                        ? <div className="w-1 h-7 rounded-sm border-2 border-dashed border-indigo-500 shrink-0 mt-0.5" />
                        : <div className={`w-1 h-7 rounded-full shrink-0 mt-0.5 ${cfg.bar}`} />
                      }
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">
                          {detail.postedSlot.label}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {firstOfferor}{extra > 0 ? ` and ${extra} more` : ''}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {formatDateShort(detail.postedSlot.startTime)}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

import { useState } from 'react'
import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, ROW_CONFIG } from '../domain/constants'
import { getShiftType, formatTime } from '../../shared/date/utils'

export interface PostModalProps {
  mySlots: SlotWithAssignment[]
  exchanges: ExchangeWithDetail[]
  preselectedId: number | undefined
  onPost: (assignmentId: number) => void
  onClose: () => void
  isPending: boolean
  error: string | null
}

export function PostModal({ mySlots, exchanges, preselectedId, onPost, onClose, isPending, error }: PostModalProps) {
  const [selected, setSelected] = useState<number | null>(preselectedId ?? null)

  const alreadyPostedIds = new Set(
    exchanges
      .filter(e => e.exchange.status === 'open' && e.exchange.postedByUserId === CURRENT_USER_ID)
      .map(e => e.exchange.postedAssignmentId),
  )
  const available = mySlots.filter(s => s.assignment && !alreadyPostedIds.has(s.assignment.id))

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 mx-4"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-gray-900 mb-1">Post shift to exchange</h3>
        <p className="text-sm text-gray-500 mb-3">Select the shift you want to exchange:</p>

        {available.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            You don't have available shifts to post
          </p>
        ) : (
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {available.map(s => {
              if (!s.assignment) return null
              const assignmentId = s.assignment.id
              const cfg = ROW_CONFIG[getShiftType(s.slot.label)]
              return (
                <button
                  key={s.slot.id}
                  onClick={() => setSelected(assignmentId)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                    selected === assignmentId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${cfg.badgeClass}`}>
                      {cfg.letter}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{s.slot.label}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatTime(s.slot.startTime)} → {formatTime(s.slot.endTime)}
                  </p>
                </button>
              )
            })}
          </div>
        )}

        {error && <p className="text-xs text-red-600 mb-3">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => { if (selected !== null) onPost(selected) }}
            disabled={selected === null || isPending}
            className="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? 'Posting…' : 'Post'}
          </button>
        </div>
      </div>
    </div>
  )
}

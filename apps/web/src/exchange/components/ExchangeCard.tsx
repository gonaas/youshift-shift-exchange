import { useState } from 'react'
import type { SlotWithAssignment, ExchangeWithDetail, OfferWithDetail } from '@shift-exchange/types'
import { ROW_CONFIG } from '../domain/constants'
import { getShiftType, formatTime, formatDateShort, pendingOfferCount, slotDurationHours } from '../../shared/date/utils'

// ── OfferSelect ───────────────────────────────────────

interface OfferSelectProps {
  mySlots: SlotWithAssignment[]
  selectedId: number | null
  onSelect: (id: number) => void
  onSubmit: () => void
  onCancel: () => void
  isPending: boolean
  error: string | null
}

function OfferSelect({ mySlots, selectedId, onSelect, onSubmit, onCancel, isPending, error }: OfferSelectProps) {
  return (
    <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50 p-2">
      <p className="text-xs font-medium text-gray-700 mb-1">Select one of your shifts:</p>
      <select
        value={selectedId ?? ''}
        onChange={e => { const v = Number(e.target.value); if (v) onSelect(v) }}
        className="w-full text-xs rounded border border-gray-200 px-2 py-1 mb-2 bg-white"
      >
        <option value="">— choose a shift —</option>
        {mySlots.map(s => {
          if (!s.assignment) return null
          return (
            <option key={s.slot.id} value={s.assignment.id}>
              {s.slot.label} · {formatTime(s.slot.startTime)}–{formatTime(s.slot.endTime)}
            </option>
          )
        })}
      </select>
      <div className="flex gap-2">
        <button
          onClick={onSubmit}
          disabled={!selectedId || isPending}
          className="flex-1 px-2 py-1 rounded text-xs font-medium bg-blue-600 text-white disabled:opacity-50 hover:bg-blue-700"
        >
          {isPending ? 'Sending…' : 'Confirm offer'}
        </button>
        <button onClick={onCancel} className="px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-100">
          Cancel
        </button>
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}

// ── AcceptOffers ──────────────────────────────────────

interface AcceptOffersProps {
  offers: OfferWithDetail[]
  onAccept: (offerId: number) => void
  onClose: () => void
  isPending: boolean
  error: string | null
}

function AcceptOffers({ offers, onAccept, onClose, isPending, error }: AcceptOffersProps) {
  const pending = offers.filter(o => o.offer.status === 'pending')
  return (
    <div className="mt-2">
      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
      {pending.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-2">No offers yet</p>
      ) : (
        <div className="space-y-1">
          {pending.map(o => (
            <div
              key={o.offer.id}
              className="flex items-center justify-between rounded border border-gray-100 px-2 py-1.5 bg-white"
            >
              <div className="text-xs">
                <p className="font-medium text-gray-700">{o.offeringUser.name}</p>
                <p className="text-gray-400">
                  {o.offeredSlot.label} · {formatTime(o.offeredSlot.startTime)}–{formatTime(o.offeredSlot.endTime)}
                </p>
              </div>
              <button
                onClick={() => onAccept(o.offer.id)}
                disabled={isPending}
                className="ml-2 px-2 py-1 rounded text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Accept
              </button>
            </div>
          ))}
        </div>
      )}
      <button onClick={onClose} className="text-xs text-gray-400 hover:text-gray-600 mt-2">
        ← Back
      </button>
    </div>
  )
}

// ── ExchangeCard ──────────────────────────────────────

type CardMode = 'idle' | 'offering' | 'reviewing'

export interface ExchangeCardProps {
  detail: ExchangeWithDetail
  isOwnPost: boolean
  mySlots: SlotWithAssignment[]
  onSubmitOffer: (exchangeId: number, assignmentId: number) => void
  onAccept: (exchangeId: number, offerId: number) => void
  offerPending: boolean
  acceptPending: boolean
}

export function ExchangeCard({
  detail, isOwnPost, mySlots,
  onSubmitOffer, onAccept,
  offerPending, acceptPending,
}: ExchangeCardProps) {
  const [mode, setMode]           = useState<CardMode>('idle')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [offerError, setOfferError] = useState<string | null>(null)
  const [acceptError, setAcceptError] = useState<string | null>(null)

  const { exchange, postedSlot, postedByUser, offers } = detail
  const cfg       = ROW_CONFIG[getShiftType(postedSlot.label)]
  const offerCnt  = pendingOfferCount(detail)
  const duration  = slotDurationHours(postedSlot.startTime, postedSlot.endTime)
  const dateLabel = formatDateShort(postedSlot.startTime)
  const timeRange = `${formatTime(postedSlot.startTime)}–${formatTime(postedSlot.endTime)}`
  const highlighted = isOwnPost && offerCnt > 0

  function handleStartOffer() {
    setMode('offering')
    setSelectedId(null)
    setOfferError(null)
  }

  function handleSubmitOffer() {
    if (!selectedId) return
    setOfferError(null)
    onSubmitOffer(exchange.id, selectedId)
  }

  function handleAccept(offerId: number) {
    setAcceptError(null)
    onAccept(exchange.id, offerId)
  }

  return (
    <div className="py-3">
      <div className={highlighted ? 'rounded-lg p-3 bg-blue-50 border border-blue-100 -mx-1' : ''}>
        {/* Row 1: type badge + date + duration */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${cfg.badgeClass}`}>
              {cfg.letter}
            </span>
            <div>
              <span className="text-sm font-medium text-gray-800">{dateLabel}</span>
              <span className="text-xs text-gray-400"> · {timeRange}</span>
            </div>
          </div>
          <span className="text-xs font-medium text-gray-500">{duration}h</span>
        </div>

        {/* Row 2: poster */}
        {isOwnPost ? (
          <p className="text-xs text-gray-400 mt-0.5">Your shift · posted</p>
        ) : (
          <p className="text-sm font-medium text-gray-700 mt-0.5">{postedByUser.name}</p>
        )}

        {/* Row 3: offer count */}
        <p className="text-xs text-gray-400 mt-0.5">
          {offerCnt} {offerCnt === 1 ? 'offer' : 'offers'} · Posted
        </p>

        {/* Row 4: actions */}
        {mode === 'idle' && exchange.status === 'open' && (
          <div className="flex gap-2 mt-2">
            {isOwnPost ? (
              <button
                onClick={() => setMode('reviewing')}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Review offers →
              </button>
            ) : (
              <button
                onClick={handleStartOffer}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Offer a shift
              </button>
            )}
          </div>
        )}

        {mode === 'offering' && (
          <OfferSelect
            mySlots={mySlots}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onSubmit={handleSubmitOffer}
            onCancel={() => setMode('idle')}
            isPending={offerPending}
            error={offerError}
          />
        )}

        {mode === 'reviewing' && (
          <AcceptOffers
            offers={offers}
            onAccept={handleAccept}
            onClose={() => setMode('idle')}
            isPending={acceptPending}
            error={acceptError}
          />
        )}
      </div>
    </div>
  )
}

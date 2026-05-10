import type { SlotWithAssignment, ExchangeWithDetail, OfferWithDetail, SectionSlot } from '@shift-exchange/types'
import { CURRENT_USER_ID, ROW_CONFIG, type SelectedCell } from '../domain/constants'
import { getShiftType, formatTime, formatDateShort, findExchangeForAssignment } from '../../shared/date/utils'

function hasConflict(mySlot: SectionSlot, postedSlot: SectionSlot): boolean {
  const sameDay = mySlot.startTime.slice(0, 10) === postedSlot.startTime.slice(0, 10)
  const overlap =
    new Date(mySlot.startTime) < new Date(postedSlot.endTime) &&
    new Date(postedSlot.startTime) < new Date(mySlot.endTime)
  return sameDay || overlap
}

// ── ShiftInfoCard ─────────────────────────────────────

interface ShiftInfoCardProps {
  slot: { label: string; startTime: string; endTime: string }
  userName: string
  isOwn?: boolean
}

function ShiftInfoCard({ slot, userName, isOwn }: ShiftInfoCardProps) {
  const cfg = ROW_CONFIG[getShiftType(slot.label)]
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5">
      {cfg.isDashed
        ? <div className="w-1 h-10 rounded-sm border-2 border-dashed border-indigo-500 shrink-0" />
        : <div className={`w-1 h-10 rounded-full shrink-0 ${cfg.bar}`} />
      }
      <div>
        <p className="text-sm font-semibold text-gray-800">{slot.label}</p>
        <p className="text-xs text-gray-500">{formatDateShort(slot.startTime)}</p>
        <p className="text-xs text-gray-400 tabular-nums">
          {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
        </p>
      </div>
      <div className="ml-auto text-right">
        <p className="text-sm font-medium text-gray-700">{userName}</p>
        {isOwn && <p className="text-xs text-blue-600 font-semibold">You</p>}
      </div>
    </div>
  )
}

// ── ModePropose — Case A ──────────────────────────────

interface ModeProposeProps {
  exchange: ExchangeWithDetail
  availableSlots: SlotWithAssignment[]
  conflictingAssignmentIds: Set<number>
  myPendingOffer: OfferWithDetail | undefined
  onOffer: (exchangeId: number, assignmentId: number) => void
  onWithdraw: (offerId: number) => void
  onChangeOffer: (offerId: number, exchangeId: number, newAssignmentId: number) => void
  offerPending: boolean
  withdrawPending: boolean
  offerError: string | null
  withdrawError: string | null
  onPreview: (swap: { idA: number; idB: number } | null) => void
  previewSwap: { idA: number; idB: number } | null
}

function ModePropose({
  exchange,
  availableSlots,
  conflictingAssignmentIds,
  myPendingOffer,
  onOffer,
  onWithdraw,
  onChangeOffer,
  offerPending,
  withdrawPending,
  offerError,
  withdrawError,
  onPreview,
  previewSwap,
}: ModeProposeProps) {
  const isPending = offerPending || withdrawPending
  const postedAssignmentId = exchange.exchange.postedAssignmentId
  const currentOfferSlot = myPendingOffer
    ? availableSlots.find(s => s.assignment?.id === myPendingOffer.offer.offeredAssignmentId)
    : undefined
  const otherSlots = availableSlots.filter(
    s => s.assignment?.id !== myPendingOffer?.offer.offeredAssignmentId,
  )
  const pinnedAssignmentId = currentOfferSlot?.assignment?.id
  const pinnedCfg = currentOfferSlot ? ROW_CONFIG[getShiftType(currentOfferSlot.slot.label)] : null
  const isPinnedPreview = pinnedAssignmentId !== undefined && previewSwap?.idB === pinnedAssignmentId

  function handleTogglePreviewForCard(assignmentId: number) {
    if (previewSwap?.idB === assignmentId) {
      onPreview(null)
    } else {
      onPreview({ idA: postedAssignmentId, idB: assignmentId })
    }
  }

  function handleOfferCard(assignmentId: number) {
    if (!myPendingOffer) {
      onOffer(exchange.exchange.id, assignmentId)
    } else {
      onChangeOffer(myPendingOffer.offer.id, exchange.exchange.id, assignmentId)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Two-column row */}
      <div className="flex gap-6 items-start">
        {/* Left: companion's shift */}
        <div className="w-52 shrink-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            1. Colleague's shift
          </p>
          <ShiftInfoCard
            slot={exchange.postedSlot}
            userName={exchange.postedByUser.name}
          />
        </div>

        {/* Right: available shifts as cards */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            2. Select one of your available shifts
          </p>
          {availableSlots.length === 0 ? (
            <p className="text-sm text-gray-400 py-3">
              No available shifts to propose
            </p>
          ) : (
            <div className="flex gap-3 items-start">

              {/* Pinned: the currently-offered card — lives outside the scroll container */}
              {currentOfferSlot && pinnedCfg && pinnedAssignmentId !== undefined && (
                <div className="w-44 shrink-0 flex flex-col rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${pinnedCfg.badgeClass}`}>
                      {pinnedCfg.letter}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                      Offered
                    </span>
                  </div>
                  <p className="text-xs font-medium text-gray-700 leading-tight">{currentOfferSlot.slot.label}</p>
                  <p className="text-[11px] text-gray-500">{formatDateShort(currentOfferSlot.slot.startTime)}</p>
                  <p className="text-xs text-gray-400 tabular-nums">
                    {formatTime(currentOfferSlot.slot.startTime)} – {formatTime(currentOfferSlot.slot.endTime)}
                  </p>
                  <div className="flex gap-1.5 mt-auto pt-1">
                    <button
                      onClick={() => handleTogglePreviewForCard(pinnedAssignmentId)}
                      className={`flex-1 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                        isPinnedPreview
                          ? 'border-amber-400 bg-amber-100 text-amber-700 hover:bg-amber-200'
                          : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                      }`}
                    >
                      {isPinnedPreview ? 'Hide' : 'Preview'}
                    </button>
                    <button
                      onClick={() => onWithdraw(myPendingOffer!.offer.id)}
                      disabled={isPending}
                      className="flex-1 py-1.5 rounded-md text-xs font-medium border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50 transition-colors"
                    >
                      {withdrawPending ? '…' : 'Withdraw'}
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable: the remaining shifts */}
              <div className={`flex gap-2 overflow-x-auto pb-1 ${currentOfferSlot ? 'flex-1 min-w-0' : ''}`}>
                {otherSlots.map(s => {
                  if (!s.assignment) return null
                  const assignmentId = s.assignment.id
                  const cfg = ROW_CONFIG[getShiftType(s.slot.label)]
                  const isThisPreview = previewSwap?.idB === assignmentId
                  const isConflicting = conflictingAssignmentIds.has(assignmentId)
                  return (
                    <div
                      key={s.slot.id}
                      className={`w-44 shrink-0 flex flex-col rounded-lg border border-gray-200 px-3 py-2.5 gap-1.5 transition-colors ${isConflicting ? 'bg-gray-50 opacity-60' : 'bg-white'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${cfg.badgeClass}`}>
                          {cfg.letter}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-gray-700 leading-tight">{s.slot.label}</p>
                      <p className="text-[11px] text-gray-500">{formatDateShort(s.slot.startTime)}</p>
                      <p className="text-xs text-gray-400 tabular-nums">
                        {formatTime(s.slot.startTime)} – {formatTime(s.slot.endTime)}
                      </p>
                      {isConflicting && (
                        <p className="text-[10px] text-red-500 font-medium">Conflict</p>
                      )}
                      <div className="flex gap-1.5 mt-auto pt-1">
                        <button
                          onClick={() => handleTogglePreviewForCard(assignmentId)}
                          className={`flex-1 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                            isThisPreview
                              ? 'border-amber-400 bg-amber-100 text-amber-700 hover:bg-amber-200'
                              : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                          }`}
                        >
                          {isThisPreview ? 'Hide' : 'Preview'}
                        </button>
                        <button
                          onClick={() => handleOfferCard(assignmentId)}
                          disabled={isPending || isConflicting}
                          className="flex-1 py-1.5 rounded-md text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {myPendingOffer ? 'Change' : 'Send'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

            </div>
          )}
        </div>
      </div>

      {offerError && <p className="text-xs text-red-600">{offerError}</p>}
      {withdrawError && <p className="text-xs text-red-600">{withdrawError}</p>}
    </div>
  )
}

// ── ModeNoExchange — Case B ───────────────────────────

interface ModeNoExchangeProps {
  item: SlotWithAssignment
}

function ModeNoExchange({ item }: ModeNoExchangeProps) {
  return (
    <div className="space-y-3">
      <ShiftInfoCard
        slot={item.slot}
        userName={item.assignedUser?.name ?? '—'}
      />
      <p className="text-sm text-gray-400 text-center py-2">
        No open exchange for this shift
      </p>
    </div>
  )
}

// ── ModePost — Case C ─────────────────────────────────

interface ModePostProps {
  item: SlotWithAssignment
  onPost: (assignmentId: number) => void
  postPending: boolean
  postError: string | null
}

function ModePost({ item, onPost, postPending, postError }: ModePostProps) {
  if (!item.assignment) return null
  const assignmentId = item.assignment.id
  return (
    <div className="space-y-4">
      <ShiftInfoCard slot={item.slot} userName="You" isOwn />
      {postError && <p className="text-xs text-red-600">{postError}</p>}
      <button
        onClick={() => onPost(assignmentId)}
        disabled={postPending}
        className="w-full py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {postPending ? 'Publishing…' : 'Post shift for exchange'}
      </button>
    </div>
  )
}

// ── ModeAccepted — Case D (accepted) ─────────────────

interface ModeAcceptedProps {
  exchange: ExchangeWithDetail
  onClose: () => void
}

function ModeAccepted({ exchange, onClose }: ModeAcceptedProps) {
  const acceptedOffer = exchange.offers.find(o => o.offer.status === 'accepted')
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 flex items-start gap-3">
        <span className="text-green-500 text-lg leading-none mt-0.5">✓</span>
        <div>
          <p className="text-sm font-semibold text-green-800">Exchange completed!</p>
          <p className="text-xs text-green-600 mt-0.5">Your shift has been successfully swapped.</p>
        </div>
      </div>
      {acceptedOffer && (
        <div className="flex gap-4 items-start">
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">You gave</p>
            <ShiftInfoCard slot={exchange.postedSlot} userName="You" isOwn />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">You received</p>
            <ShiftInfoCard slot={acceptedOffer.offeredSlot} userName={acceptedOffer.offeringUser.name} />
          </div>
        </div>
      )}
      <div className="flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}

// ── ModeReviewOffers — Case D (open) ─────────────────

interface ModeReviewOffersProps {
  exchange: ExchangeWithDetail
  onAccept: (exchangeId: number, offerId: number) => void
  onReject: (offerId: number) => void
  onCancel: (exchangeId: number) => void
  acceptPending: boolean
  rejectPending: boolean
  cancelPending: boolean
  acceptError: string | null
  rejectError: string | null
  cancelError: string | null
  onPreview: (swap: { idA: number; idB: number } | null) => void
  previewSwap: { idA: number; idB: number } | null
  highlightedOfferedAssignmentId: number | null
  onHighlightOffer: (id: number | null) => void
}

function ModeReviewOffers({
  exchange,
  onAccept,
  onReject,
  onCancel,
  acceptPending,
  rejectPending,
  cancelPending,
  acceptError,
  rejectError,
  cancelError,
  onPreview,
  previewSwap,
  highlightedOfferedAssignmentId,
  onHighlightOffer,
}: ModeReviewOffersProps) {
  const pending = exchange.offers.filter((o: OfferWithDetail) => o.offer.status === 'pending')
  const postedAssignmentId = exchange.exchange.postedAssignmentId
  const anyPending = acceptPending || rejectPending || cancelPending

  function handleTogglePreview(offeredAssignmentId: number) {
    if (previewSwap?.idB === offeredAssignmentId) {
      onPreview(null)
    } else {
      onPreview({ idA: postedAssignmentId, idB: offeredAssignmentId })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-6 items-start">
        <div className="w-52 shrink-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Your shift
          </p>
          <ShiftInfoCard slot={exchange.postedSlot} userName="You" isOwn />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Received offers
          </p>
          {acceptError && <p className="text-xs text-red-600 mb-2">{acceptError}</p>}
          {rejectError && <p className="text-xs text-red-600 mb-2">{rejectError}</p>}
          {pending.length === 0 ? (
            <p className="text-sm text-gray-400 py-3">
              Your shift is published, no offers yet
            </p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {pending.map((o: OfferWithDetail) => {
                const cfg = ROW_CONFIG[getShiftType(o.offeredSlot.label)]
                const isThisPreview = previewSwap?.idB === o.offer.offeredAssignmentId
                const isHighlighted = !isThisPreview && highlightedOfferedAssignmentId === o.offer.offeredAssignmentId
                return (
                  <div
                    key={o.offer.id}
                    onClick={() =>
                      onHighlightOffer(
                        highlightedOfferedAssignmentId === o.offer.offeredAssignmentId
                          ? null
                          : o.offer.offeredAssignmentId,
                      )
                    }
                    className={`w-44 shrink-0 flex flex-col rounded-lg border px-3 py-2.5 gap-1.5 transition-colors cursor-pointer ${
                      isThisPreview
                        ? 'border-amber-300 bg-amber-50'
                        : isHighlighted
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${cfg.badgeClass}`}>
                        {cfg.letter}
                      </span>
                      <span className="text-xs text-gray-500 truncate ml-2">{o.offeringUser.name}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 leading-tight">{o.offeredSlot.label}</p>
                    <p className="text-[11px] text-gray-500">{formatDateShort(o.offeredSlot.startTime)}</p>
                    <p className="text-xs text-gray-400 tabular-nums">
                      {formatTime(o.offeredSlot.startTime)} – {formatTime(o.offeredSlot.endTime)}
                    </p>
                    <div className="flex flex-col gap-1 mt-auto pt-1">
                      <button
                        onClick={() => handleTogglePreview(o.offer.offeredAssignmentId)}
                        className={`w-full py-1.5 rounded-md text-xs font-medium border transition-colors ${
                          isThisPreview
                            ? 'border-amber-400 bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                        }`}
                      >
                        {isThisPreview ? 'Hide' : 'Preview'}
                      </button>
                      <div className="flex gap-1">
                        <button
                          onClick={() => onReject(o.offer.id)}
                          disabled={anyPending}
                          className="flex-1 py-1.5 rounded-md text-xs font-medium border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => onAccept(exchange.exchange.id, o.offer.id)}
                          disabled={anyPending}
                          className="flex-1 py-1.5 rounded-md text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      {cancelError && <p className="text-xs text-red-600">{cancelError}</p>}
      <div className="flex justify-end">
        <button
          onClick={() => onCancel(exchange.exchange.id)}
          disabled={cancelPending || acceptPending}
          className="text-xs text-red-400 hover:text-red-600 hover:underline underline-offset-2 disabled:opacity-40 transition-colors"
        >
          {cancelPending ? 'Canceling…' : 'Cancel post'}
        </button>
      </div>
    </div>
  )
}

// ── ShiftContextPanel ─────────────────────────────────

export interface ShiftContextPanelProps {
  selectedCell: SelectedCell
  mySlots: SlotWithAssignment[]
  exchanges: ExchangeWithDetail[]
  onPost: (assignmentId: number) => void
  onOffer: (exchangeId: number, assignmentId: number) => void
  onAccept: (exchangeId: number, offerId: number) => void
  onCancel: (exchangeId: number) => void
  onWithdraw: (offerId: number) => void
  onChangeOffer: (offerId: number, exchangeId: number, newAssignmentId: number) => void
  onReject: (offerId: number) => void
  postPending: boolean
  offerPending: boolean
  acceptPending: boolean
  cancelPending: boolean
  withdrawPending: boolean
  rejectPending: boolean
  postError: string | null
  offerError: string | null
  acceptError: string | null
  cancelError: string | null
  withdrawError: string | null
  rejectError: string | null
  onClose: () => void
  onPreview: (swap: { idA: number; idB: number } | null) => void
  previewSwap: { idA: number; idB: number } | null
  highlightedAssignmentId: number | null
  onHighlightOffer: (id: number | null) => void
}

export function ShiftContextPanel({
  selectedCell,
  mySlots,
  exchanges,
  onPost,
  onOffer,
  onAccept,
  onCancel,
  onWithdraw,
  onChangeOffer,
  onReject,
  postPending,
  offerPending,
  acceptPending,
  cancelPending,
  withdrawPending,
  rejectPending,
  postError,
  offerError,
  acceptError,
  cancelError,
  withdrawError,
  rejectError,
  onClose,
  onPreview,
  previewSwap,
  highlightedAssignmentId,
  onHighlightOffer,
}: ShiftContextPanelProps) {
  const { isOwn, item } = selectedCell
  const exchange = findExchangeForAssignment(exchanges, selectedCell.assignmentId)
  const ownAcceptedExchange = isOwn
    ? exchanges.find(
        e => e.exchange.postedAssignmentId === selectedCell.assignmentId &&
             e.exchange.status === 'accepted',
      )
    : undefined

  const currentExchangeId = exchange?.exchange.id
  const alreadyPostedIds = new Set(
    exchanges
      .filter(e => e.exchange.status === 'open' && e.exchange.postedByUserId === CURRENT_USER_ID)
      .map(e => e.exchange.postedAssignmentId),
  )
  const alreadyOfferedIds = new Set(
    exchanges
      .flatMap(e => e.offers)
      .filter(o =>
        o.offer.offeringUserId === CURRENT_USER_ID &&
        o.offer.status === 'pending' &&
        o.offer.exchangeId !== currentExchangeId,
      )
      .map(o => o.offer.offeredAssignmentId),
  )
  const availableSlots = mySlots.filter(
    s => s.assignment && !alreadyPostedIds.has(s.assignment.id) && !alreadyOfferedIds.has(s.assignment.id),
  )
  const conflictingAssignmentIds = new Set(
    exchange !== undefined
      ? availableSlots
          .filter(s => s.assignment && hasConflict(s.slot, exchange.postedSlot))
          .map(s => s.assignment!.id)
      : [],
  )

  const myPendingOffer = exchange?.offers.find(
    o => o.offer.offeringUserId === CURRENT_USER_ID && o.offer.status === 'pending',
  )

  let title: string
  let content: React.ReactNode

  if (ownAcceptedExchange) {
    title = 'Exchange completed'
    content = <ModeAccepted exchange={ownAcceptedExchange} onClose={onClose} />
  } else if (!isOwn && exchange !== undefined) {
    title = myPendingOffer ? 'Your proposal sent' : 'Propose shift exchange'
    content = (
      <ModePropose
        exchange={exchange}
        availableSlots={availableSlots}
        conflictingAssignmentIds={conflictingAssignmentIds}
        myPendingOffer={myPendingOffer}
        onOffer={onOffer}
        onWithdraw={onWithdraw}
        onChangeOffer={onChangeOffer}
        offerPending={offerPending}
        withdrawPending={withdrawPending}
        offerError={offerError}
        withdrawError={withdrawError}
        onPreview={onPreview}
        previewSwap={previewSwap}
      />
    )
  } else if (!isOwn && exchange === undefined) {
    title = 'Selected shift'
    content = <ModeNoExchange item={item} />
  } else if (isOwn && exchange === undefined) {
    title = 'Post shift for exchange'
    content = (
      <ModePost
        item={item}
        onPost={onPost}
        postPending={postPending}
        postError={postError}
      />
    )
  } else {
    title = 'Received offers'
    content = (
      <ModeReviewOffers
        exchange={exchange!}
        onAccept={onAccept}
        onReject={onReject}
        onCancel={onCancel}
        acceptPending={acceptPending}
        rejectPending={rejectPending}
        cancelPending={cancelPending}
        acceptError={acceptError}
        rejectError={rejectError}
        cancelError={cancelError}
        onPreview={onPreview}
        previewSwap={previewSwap}
        highlightedOfferedAssignmentId={highlightedAssignmentId}
        onHighlightOffer={onHighlightOffer}
      />
    )
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
          aria-label="Close panel"
        >
          ×
        </button>
      </div>
      {content}
    </div>
  )
}

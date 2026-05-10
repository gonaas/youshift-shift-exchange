import { useState } from 'react'
import { useExchangeData } from '../hooks/useExchangeData'
import { useExchangeMutations } from '../hooks/useExchangeMutations'
import { useScheduleFilters } from '../hooks/useScheduleFilters'
import { FilterBar } from '../components/FilterBar'
import { CalendarGrid } from '../components/CalendarGrid'
import { ShiftContextPanel } from '../components/ShiftContextPanel'
import { UpcomingShiftsPanel } from '../components/UpcomingShiftsPanel'
import { SkeletonRows, ErrorBanner } from '../components/primitives'
import type { SelectedCell } from '../domain/constants'
import type { ExchangeWithDetail } from '@shift-exchange/types'

export default function Exchange() {
  const { allSlots, mySlots, exchanges, isLoadingShifts, isLoadingExchanges, shiftsError, exchangesError } =
    useExchangeData()
  const { postMutation, offerMutation, acceptMutation, cancelMutation, withdrawMutation, rejectMutation } = useExchangeMutations()
  const { activeFilter, setActiveFilter, weekOffset, shiftWeek, typeFilter, toggleType, counts, label, filteredSlots } =
    useScheduleFilters(allSlots, exchanges)

  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null)
  const [previewSwap, setPreviewSwap] = useState<{ idA: number; idB: number } | null>(null)
  const [highlightedAssignmentId, setHighlightedAssignmentId] = useState<number | null>(null)
  const [postError,    setPostError]    = useState<string | null>(null)
  const [offerError,   setOfferError]   = useState<string | null>(null)
  const [acceptError,  setAcceptError]  = useState<string | null>(null)
  const [cancelError,   setCancelError]   = useState<string | null>(null)
  const [withdrawError, setWithdrawError] = useState<string | null>(null)
  const [rejectError,   setRejectError]   = useState<string | null>(null)

  function handleHighlightOffer(assignmentId: number | null) {
    setHighlightedAssignmentId(assignmentId)
  }

  function handleCellClick(payload: SelectedCell) {
    setSelectedCell(payload)
    setPreviewSwap(null)
    setHighlightedAssignmentId(null)
    setPostError(null)
    setOfferError(null)
    setAcceptError(null)
    setCancelError(null)
    setWithdrawError(null)
    setRejectError(null)
  }

  function handleClose() {
    setSelectedCell(null)
    setPreviewSwap(null)
    setHighlightedAssignmentId(null)
    setPostError(null)
    setOfferError(null)
    setAcceptError(null)
    setCancelError(null)
    setWithdrawError(null)
    setRejectError(null)
  }

  function handlePost(assignmentId: number) {
    setPostError(null)
    postMutation.mutate(
      { assignmentId },
      {
        onSuccess: () => setSelectedCell(null),
        onError: e => setPostError(e.message),
      },
    )
  }

  function handleOffer(exchangeId: number, assignmentId: number) {
    setOfferError(null)
    offerMutation.mutate(
      { exchangeId, assignmentId },
      { onError: e => setOfferError(e.message) },
    )
  }

  function handleAccept(exchangeId: number, offerId: number) {
    setAcceptError(null)
    acceptMutation.mutate(
      { exchangeId, offerId },
      { onError: e => setAcceptError(e.message) },
    )
  }

  function handleReject(offerId: number) {
    setRejectError(null)
    rejectMutation.mutate(
      { offerId },
      { onError: e => setRejectError(e.message) },
    )
  }

  function handleCancel(exchangeId: number) {
    setCancelError(null)
    cancelMutation.mutate(
      { exchangeId },
      {
        onSuccess: () => setSelectedCell(null),
        onError: e => setCancelError(e.message),
      },
    )
  }

  function handleWithdraw(offerId: number) {
    setWithdrawError(null)
    withdrawMutation.mutate(
      { offerId },
      { onError: e => setWithdrawError(e.message) },
    )
  }

  function handleChangeOffer(offerId: number, exchangeId: number, newAssignmentId: number) {
    setWithdrawError(null)
    setOfferError(null)
    withdrawMutation.mutate(
      { offerId },
      {
        onSuccess: () => offerMutation.mutate(
          { exchangeId, assignmentId: newAssignmentId },
          { onError: e => setOfferError(e.message) },
        ),
        onError: e => setWithdrawError(e.message),
      },
    )
  }

  function handleSelectExchange(exchange: ExchangeWithDetail) {
    const item = mySlots.find(s => s.assignment?.id === exchange.exchange.postedAssignmentId)
    if (!item) return
    setSelectedCell({
      assignmentId: exchange.exchange.postedAssignmentId,
      isOwn: true,
      exchange,
      slotId: item.slot.id,
      item,
    })
    setHighlightedAssignmentId(null)
    setCancelError(null)
    setAcceptError(null)
  }

  return (
    <div className="flex gap-6 items-start">
      {/* LEFT — schedule + context panel */}
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        <FilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          weekOffset={weekOffset}
          onWeekChange={shiftWeek}
          typeFilter={typeFilter}
          onTypeToggle={toggleType}
          counts={counts}
          label={label}
        />

        {isLoadingShifts && <SkeletonRows />}
        {shiftsError && <ErrorBanner message={`Error loading shifts: ${shiftsError.message}`} />}
        {!isLoadingShifts && !shiftsError && (
          <CalendarGrid
            allSlots={filteredSlots}
            previewSlotsPool={allSlots}
            exchanges={exchanges}
            weekOffset={weekOffset}
            typeFilter={typeFilter}
            onCellClick={handleCellClick}
            selectedAssignmentId={selectedCell?.assignmentId ?? null}
            previewSwap={previewSwap}
            highlightedAssignmentId={highlightedAssignmentId}
          />
        )}

        {selectedCell && (
          <ShiftContextPanel
            key={selectedCell.assignmentId}
            selectedCell={selectedCell}
            mySlots={mySlots}
            exchanges={exchanges}
            onPost={handlePost}
            onOffer={handleOffer}
            onAccept={handleAccept}
            onCancel={handleCancel}
            onWithdraw={handleWithdraw}
            onChangeOffer={handleChangeOffer}
            postPending={postMutation.isPending}
            offerPending={offerMutation.isPending}
            acceptPending={acceptMutation.isPending}
            cancelPending={cancelMutation.isPending}
            withdrawPending={withdrawMutation.isPending}
            rejectPending={rejectMutation.isPending}
            onReject={handleReject}
            postError={postError}
            offerError={offerError}
            acceptError={acceptError}
            cancelError={cancelError}
            withdrawError={withdrawError}
            rejectError={rejectError}
            onClose={handleClose}
            onPreview={setPreviewSwap}
            previewSwap={previewSwap}
            highlightedAssignmentId={highlightedAssignmentId}
            onHighlightOffer={handleHighlightOffer}
          />
        )}
      </div>

      {/* RIGHT — upcoming shifts sidebar */}
      <UpcomingShiftsPanel
        mySlots={mySlots}
        exchanges={exchanges}
        isLoading={isLoadingShifts || isLoadingExchanges}
        onSelectExchange={handleSelectExchange}
      />
    </div>
  )
}

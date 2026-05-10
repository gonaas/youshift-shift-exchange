import { trpc } from '../../shared/lib/trpc'

export function useExchangeData() {
  const shiftsQ    = trpc.shifts.list.useQuery()
  const myShiftsQ  = trpc.shifts.listMyAssignments.useQuery()
  const exchangesQ = trpc.exchange.list.useQuery()

  return {
    allSlots:           shiftsQ.data   ?? [],
    mySlots:            myShiftsQ.data ?? [],
    exchanges:          exchangesQ.data ?? [],
    isLoadingShifts:    shiftsQ.isLoading,
    isLoadingExchanges: exchangesQ.isLoading,
    shiftsError:        shiftsQ.error ?? null,
    exchangesError:     exchangesQ.error ?? null,
  }
}

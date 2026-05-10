import { trpc } from '../../shared/lib/trpc'

export function useExchangeMutations() {
  const utils = trpc.useUtils()
  const invalidate = () => { void utils.exchange.list.invalidate() }

  const postMutation    = trpc.exchange.post.useMutation({ onSuccess: invalidate })
  const offerMutation   = trpc.exchange.offer.useMutation({ onSuccess: invalidate })
  const acceptMutation  = trpc.exchange.accept.useMutation({
    onSuccess: () => {
      void utils.exchange.list.invalidate()
      void utils.shifts.list.invalidate()
      void utils.shifts.listMyAssignments.invalidate()
    },
  })
  const cancelMutation  = trpc.exchange.cancel.useMutation({ onSuccess: invalidate })
  const withdrawMutation = trpc.exchange.withdrawOffer.useMutation({ onSuccess: invalidate, onError: invalidate })
  const rejectMutation  = trpc.exchange.rejectOffer.useMutation({ onSuccess: invalidate })

  return { postMutation, offerMutation, acceptMutation, cancelMutation, withdrawMutation, rejectMutation }
}

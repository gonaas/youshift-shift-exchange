/**
 * Exchange.tsx — CANDIDATE TASK
 *
 * This page is your primary implementation task. Below is a stub that renders
 * a placeholder message. Replace it with a full shift exchange UI.
 *
 * -----------------------------------------------------------------
 * What you need to build:
 * -----------------------------------------------------------------
 *
 * 1. EXCHANGE FEED
 *    - Fetch all exchanges via `trpc.exchange.list.useQuery()`
 *    - Display each open exchange showing: the slot being offered,
 *      who posted it, and any pending offers
 *
 * 2. POST A SHIFT
 *    - Let Alice post one of her own assignments for exchange
 *    - Fetch Alice's assignments via `trpc.shifts.listMyAssignments.useQuery()`
 *    - On submit call `trpc.exchange.post.useMutation()`
 *    - Invalidate the exchange list query on success
 *
 * 3. OFFER A SHIFT
 *    - For any open exchange that Alice did NOT post, let her select
 *      one of her own assignments and offer it
 *    - Call `trpc.exchange.offer.useMutation()`
 *
 * 4. ACCEPT AN OFFER
 *    - For exchanges that Alice posted, show pending offers
 *    - Let her accept one via `trpc.exchange.accept.useMutation()`
 *    - After acceptance the exchange closes and assignments are swapped
 *
 * -----------------------------------------------------------------
 * Hints:
 * -----------------------------------------------------------------
 *  - Use `trpc.useUtils()` + `.exchange.list.invalidate()` to refetch after mutations
 *  - The backend stubs return NOT_IMPLEMENTED errors until you implement them
 *  - Types are in `@shift-exchange/types` — ExchangeWithDetail, OfferWithDetail, etc.
 *  - Keep UI simple — correctness and code clarity matter more than polish
 *
 * -----------------------------------------------------------------
 * Input schemas (use these with react-hook-form or plain state):
 * -----------------------------------------------------------------
 *  PostExchangeInput  → { assignmentId: number }
 *  OfferExchangeInput → { exchangeId: number, assignmentId: number }
 *  AcceptOfferInput   → { exchangeId: number, offerId: number }
 */

export default function Exchange() {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Exchange Board</h1>
      <p className="text-gray-500">
        This page is not yet implemented — this is your task.
      </p>
      <p className="mt-4 text-sm text-gray-400">
        See the comment at the top of <code>apps/web/src/pages/Exchange.tsx</code> for
        instructions.
      </p>
    </div>
  )
}

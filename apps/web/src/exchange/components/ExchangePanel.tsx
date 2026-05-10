import { createContext, useContext, useState } from 'react'
import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'
import { CURRENT_USER_ID, type PanelTab } from '../domain/constants'
import { ExchangeCard } from './ExchangeCard'

// ── Tabs compound component ───────────────────────────

const TabsCtx = createContext<{ active: PanelTab; setActive: (t: PanelTab) => void } | null>(null)

function useTabsCtx() {
  const ctx = useContext(TabsCtx)
  if (!ctx) throw new Error('PanelTab must be inside ExchangePanel')
  return ctx
}

function PanelTab({ value, label, count }: { value: PanelTab; label: string; count: number }) {
  const { active, setActive } = useTabsCtx()
  const isActive = active === value
  return (
    <button
      onClick={() => setActive(value)}
      className={`px-3 py-2 text-sm border-b-2 whitespace-nowrap transition-colors ${
        isActive
          ? 'font-medium text-blue-600 border-blue-600'
          : 'text-gray-500 border-transparent hover:text-gray-700'
      }`}
    >
      {label}{' '}
      <span className={`text-xs ${isActive ? 'font-bold' : 'text-gray-400'}`}>{count}</span>
    </button>
  )
}

// ── ExchangePanel ─────────────────────────────────────

export interface ExchangePanelProps {
  exchanges: ExchangeWithDetail[]
  isLoading: boolean
  error: string | null
  mySlots: SlotWithAssignment[]
  onSubmitOffer: (exchangeId: number, assignmentId: number) => void
  onAccept: (exchangeId: number, offerId: number) => void
  onPostClick: () => void
  offerPending: boolean
  acceptPending: boolean
}

export function ExchangePanel({
  exchanges, isLoading, error,
  mySlots,
  onSubmitOffer, onAccept,
  onPostClick,
  offerPending, acceptPending,
}: ExchangePanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('all')

  const openCount     = exchanges.filter(e => e.exchange.status === 'open').length
  const myPostsCount  = exchanges.filter(e => e.exchange.postedByUserId === CURRENT_USER_ID).length
  const myOffersCount = exchanges.filter(e =>
    e.offers.some(o => o.offeringUser.id === CURRENT_USER_ID),
  ).length

  const visible =
    activeTab === 'my-posts'
      ? exchanges.filter(e => e.exchange.postedByUserId === CURRENT_USER_ID)
      : activeTab === 'my-offers'
        ? exchanges.filter(e => e.offers.some(o => o.offeringUser.id === CURRENT_USER_ID))
        : exchanges

  return (
    <TabsCtx.Provider value={{ active: activeTab, setActive: setActiveTab }}>
      <div className="w-96 shrink-0 sticky top-4 self-start">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-gray-900">Exchange</h2>
              <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
                {openCount} open
              </span>
            </div>
            <button
              onClick={onPostClick}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              + Post
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-100 px-2">
            <PanelTab value="all"       label="All"        count={exchanges.length} />
            <PanelTab value="my-posts"  label="My posts"   count={myPostsCount} />
            <PanelTab value="my-offers" label="My offers"  count={myOffersCount} />
          </div>

          {/* Cards */}
          <div className="px-4 pb-4 max-h-[70vh] overflow-y-auto">
            {isLoading && (
              <div className="animate-pulse space-y-3 py-3">
                {[0, 1, 2].map(i => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                    <div className="h-3 w-1/2 rounded bg-gray-100" />
                    <div className="h-3 w-2/3 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            )}

            {error && <p className="text-xs text-red-600 py-3">{error}</p>}

            {!isLoading && !error && visible.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">
                No exchanges in this category
              </p>
            )}

            {!isLoading && !error && visible.length > 0 && (
              <div className="divide-y divide-gray-50">
                {visible.map(detail => (
                  <ExchangeCard
                    key={detail.exchange.id}
                    detail={detail}
                    isOwnPost={detail.exchange.postedByUserId === CURRENT_USER_ID}
                    mySlots={mySlots}
                    onSubmitOffer={onSubmitOffer}
                    onAccept={onAccept}
                    offerPending={offerPending}
                    acceptPending={acceptPending}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </TabsCtx.Provider>
  )
}

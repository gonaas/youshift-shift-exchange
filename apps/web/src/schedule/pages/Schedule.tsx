import { trpc } from '../../shared/lib/trpc'
import ShiftCard from '../components/ShiftCard'
import type { SlotWithAssignment } from '@shift-exchange/types'

const CURRENT_USER_ID = 1 // matches server CURRENT_USER_ID

function getShiftType(label: string): 'morning' | 'afternoon' | 'night' {
  const lower = label.toLowerCase()
  if (lower.startsWith('morning')) return 'morning'
  if (lower.startsWith('afternoon')) return 'afternoon'
  return 'night'
}

function groupByDay(items: SlotWithAssignment[]): [string, SlotWithAssignment[]][] {
  const map = new Map<string, SlotWithAssignment[]>()
  for (const item of items) {
    const dateKey = item.slot.startTime.slice(0, 10) // "YYYY-MM-DD"
    const group = map.get(dateKey) ?? []
    group.push(item)
    map.set(dateKey, group)
  }
  return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
}

function formatDayHeader(isoDate: string): string {
  return new Date(isoDate + 'T12:00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function formatDateRange(items: SlotWithAssignment[]): string {
  if (!items.length) return ''
  const dates = items.map((i) => i.slot.startTime.slice(0, 10)).sort()
  const start = new Date(dates[0] + 'T12:00:00')
  const end = new Date(dates[dates.length - 1] + 'T12:00:00')
  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${fmt(start)} – ${fmt(end)}`
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 h-4 w-3/4 rounded bg-gray-200" />
      <div className="h-3 w-1/2 rounded bg-gray-200" />
      <div className="mt-3 h-3 w-2/3 rounded bg-gray-200" />
    </div>
  )
}

export default function Schedule() {
  const { data, isLoading, error } = trpc.shifts.list.useQuery()

  if (isLoading) {
    return (
      <div>
        <div className="mb-6 flex flex-col gap-4">
          <div className="animate-pulse h-8 w-48 rounded bg-gray-200" />
          <div className="animate-pulse h-5 w-64 rounded bg-gray-100" />
        </div>
        {[0, 1, 2].map((i) => (
          <section key={i} className="mb-8">
            <div className="animate-pulse mb-3 h-5 w-32 rounded bg-gray-200" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((j) => (
                <SkeletonCard key={j} />
              ))}
            </div>
          </section>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
        Failed to load schedule: {error.message}
      </div>
    )
  }

  const items = data ?? []
  const ownCount = items.filter((i) => i.assignment?.assignedUserId === CURRENT_USER_ID).length
  const dayGroups = groupByDay(items)
  const dateRange = formatDateRange(items)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Full Schedule</h1>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
          <span>
            <span className="font-medium text-gray-700">{items.length}</span> shifts total
          </span>
          <span>
            <span className="font-medium text-gray-700">{ownCount}</span> your shifts
          </span>
          {dateRange && (
            <span>Week of <span className="font-medium text-gray-700">{dateRange}</span></span>
          )}
        </div>
      </div>

      {dayGroups.map(([dateKey, dayItems]) => (
        <section key={dateKey} className="mb-8">
          <div className="sticky top-0 z-10 mb-3 border-b border-gray-200 bg-white pb-1">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              {formatDayHeader(dateKey)}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dayItems.map((item) => (
              <ShiftCard
                key={item.slot.id}
                data={item}
                isOwn={item.assignment?.assignedUserId === CURRENT_USER_ID}
                shiftType={getShiftType(item.slot.label)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

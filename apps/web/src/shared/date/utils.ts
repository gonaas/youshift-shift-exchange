import type { SlotWithAssignment, ExchangeWithDetail } from '@shift-exchange/types'

export type ShiftType = 'morning' | 'afternoon' | 'night'

export function getShiftType(label: string): ShiftType {
  const l = label.toLowerCase()
  if (l.startsWith('morning'))   return 'morning'
  if (l.startsWith('afternoon')) return 'afternoon'
  return 'night'
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso.slice(0, 10) + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function parseDayParts(isoDate: string): { day: string; month: string; weekday: string } {
  const d = new Date(isoDate + 'T12:00:00')
  return {
    day:     d.getDate().toString(),
    month:   d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
  }
}

export function isToday(isoDate: string): boolean {
  return isoDate === new Date().toISOString().slice(0, 10)
}

export function weekDates(offset: number): string[] {
  const now    = new Date()
  const utcNow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const dow    = utcNow.getUTCDay()
  utcNow.setUTCDate(utcNow.getUTCDate() - ((dow + 6) % 7) + offset * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(utcNow)
    d.setUTCDate(utcNow.getUTCDate() + i)
    return d.toISOString().slice(0, 10)
  })
}

export function weekLabel(offset: number): string {
  const dates = weekDates(offset)
  const fmt   = (s: string) =>
    new Date(s + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
  return `${fmt(dates[0])} → ${fmt(dates[6])}`
}

export function filterByWeek(items: SlotWithAssignment[], offset: number): SlotWithAssignment[] {
  const days = new Set(weekDates(offset))
  return items.filter(s => days.has(s.slot.startTime.slice(0, 10)))
}

export function groupByDay(items: SlotWithAssignment[]): [string, SlotWithAssignment[]][] {
  const map = new Map<string, SlotWithAssignment[]>()
  for (const item of items) {
    const key = item.slot.startTime.slice(0, 10)
    const arr = map.get(key) ?? []
    arr.push(item)
    map.set(key, arr)
  }
  return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
}

export function pendingOfferCount(ex: ExchangeWithDetail): number {
  return ex.offers.filter(o => o.offer.status === 'pending').length
}

export function findExchangeForAssignment(
  exchanges: ExchangeWithDetail[],
  assignmentId: number,
): ExchangeWithDetail | undefined {
  return exchanges.find(
    e => e.exchange.postedAssignmentId === assignmentId && e.exchange.status === 'open',
  )
}

export function slotDurationHours(start: string, end: string): number {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 3_600_000)
}

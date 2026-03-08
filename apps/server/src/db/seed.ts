import type {
  User,
  SectionSlot,
  ShiftAssignment,
  ShiftExchange,
  ExchangeOffer,
} from '@shift-exchange/types'

/** Returns an ISO string for today + offsetDays at the given UTC hour */
function dateAt(offsetDays: number, hour: number): string {
  const d = new Date()
  d.setUTCHours(hour, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() + offsetDays)
  return d.toISOString()
}

export const seedUsers: User[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Carol' },
  { id: 4, name: 'Dave' },
  { id: 5, name: 'Eve' },
]

// 18 slots: morning (08-16), afternoon (16-00), night (00-08) across 6 days
const slotTemplates = [
  { label: 'Morning', startHour: 8, endHour: 16, endDayOffset: 0 },
  { label: 'Afternoon', startHour: 16, endHour: 0, endDayOffset: 1 },
  { label: 'Night', startHour: 0, endHour: 8, endDayOffset: 0 },
]

export const seedSlots: SectionSlot[] = []

for (let day = 0; day < 6; day++) {
  for (let t = 0; t < slotTemplates.length; t++) {
    const tmpl = slotTemplates[t]
    const id = day * 3 + t + 1
    seedSlots.push({
      id,
      label: `${tmpl.label} – Day ${day + 1}`,
      startTime: dateAt(day, tmpl.startHour),
      endTime: dateAt(day + tmpl.endDayOffset, tmpl.endHour),
    })
  }
}

// Round-robin assign users to slots (user ids 1-5)
export const seedAssignments: ShiftAssignment[] = seedSlots.map((slot, i) => ({
  id: slot.id,
  sectionSlotId: slot.id,
  assignedUserId: (i % 5) + 1,
}))

export const seedExchanges: ShiftExchange[] = [
  // Alice (1) posted slot 1 — her Morning Day 1 shift
  {
    id: 1,
    postedAssignmentId: 1,
    postedByUserId: 1,
    status: 'open',
    offers: [],
  },
  // Bob (2) posted slot 5 — his Morning Day 2 shift; Dave has a pending offer
  {
    id: 2,
    postedAssignmentId: 5,
    postedByUserId: 2,
    status: 'open',
    offers: [],
  },
  // Carol (3) posted slot 9 — her Morning Day 3 shift
  {
    id: 3,
    postedAssignmentId: 9,
    postedByUserId: 3,
    status: 'open',
    offers: [],
  },
]

export const seedOffers: ExchangeOffer[] = [
  // Dave (4) offers his Night Day 1 shift (assignment 4) for Bob's exchange
  {
    id: 1,
    exchangeId: 2,
    offeredAssignmentId: 4,
    offeringUserId: 4,
    status: 'pending',
  },
]

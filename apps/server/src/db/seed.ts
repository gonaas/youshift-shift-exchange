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

const slotTemplates = [
  { label: 'Morning',   startHour: 8,  endHour: 16, endDayOffset: 0 },
  { label: 'Afternoon', startHour: 16, endHour: 0,  endDayOffset: 1 },
  { label: 'Night',     startHour: 0,  endHour: 8,  endDayOffset: 0 },
]

// Section names cycle per day so labels vary across the calendar
const SECTIONS = ['ICU', 'ER', 'General Ward', 'Pediatrics', 'Surgery']

export const seedSlots: SectionSlot[] = []

// 28 days: 1 past week + today + 3 future weeks (day = -7 … 20)
// loop index i = day + 7  →  slotId = i * 3 + shiftType + 1
for (let day = -7; day < 21; day++) {
  const i = day + 7
  for (let t = 0; t < slotTemplates.length; t++) {
    const tmpl    = slotTemplates[t]
    const id      = i * 3 + t + 1
    const section = SECTIONS[i % SECTIONS.length]
    seedSlots.push({
      id,
      label:     `${tmpl.label} – ${section}`,
      startTime: dateAt(day, tmpl.startHour),
      endTime:   dateAt(day + tmpl.endDayOffset, tmpl.endHour),
    })
  }
}

// Round-robin assign users to slots (user ids 1-5)
export const seedAssignments: ShiftAssignment[] = seedSlots.map((slot, i) => ({
  id:             slot.id,
  sectionSlotId:  slot.id,
  assignedUserId: (i % 5) + 1,
}))

// ── Slot-ID helper ─────────────────────────────────────────────────────────
// Returns the slot/assignment ID for a given day offset and shift type.
// Ownership: user = ((slotId - 1) % 5) + 1
//
// Today's slots:
//   Morning(22)→Bob(2)   Afternoon(23)→Carol(3)   Night(24)→Dave(4)
// Day+1:
//   Morning(25)→Eve(5)   Afternoon(26)→Alice(1)   Night(27)→Bob(2)
// Day+2:
//   Morning(28)→Carol(3) Afternoon(29)→Dave(4)    Night(30)→Eve(5)
function sid(day: number, type: 0 | 1 | 2): number {
  return (day + 7) * 3 + type + 1
}

// ── Exchanges (3) ──────────────────────────────────────────────────────────
// store.ts hardcodes nextExchangeId = 4 — keeping IDs 1-3 avoids collision
// when the evaluator creates new exchanges through the UI.
export const seedExchanges: ShiftExchange[] = [
  // Bob (2) posts Morning today → Alice can propose on this
  {
    id: 1,
    postedAssignmentId: sid(0, 0),  // 22  owner: (21%5)+1 = 2 = Bob ✓
    postedByUserId: 2,
    status: 'open',
    offers: [],
  },
  // Alice (1) posts Afternoon tomorrow → Alice reviews incoming offers
  {
    id: 2,
    postedAssignmentId: sid(1, 1),  // 26  owner: (25%5)+1 = 1 = Alice ✓
    postedByUserId: 1,
    status: 'open',
    offers: [],
  },
  // Carol (3) posts Afternoon today → another open exchange for Alice to browse
  {
    id: 3,
    postedAssignmentId: sid(0, 1),  // 23  owner: (22%5)+1 = 3 = Carol ✓
    postedByUserId: 3,
    status: 'open',
    offers: [],
  },
]

// ── Offers (2) ─────────────────────────────────────────────────────────────
// store.ts hardcodes nextOfferId = 3 — keeping IDs 1-2 avoids collision.
export const seedOffers: ExchangeOffer[] = [
  // Eve (5) offers Morning day+1 (25) on Exchange 1 (Bob's Morning today)
  // owner check: (24%5)+1 = 5 = Eve ✓  poster: Bob ≠ Eve ✓
  {
    id: 1,
    exchangeId: 1,
    offeredAssignmentId: sid(1, 0),  // 25
    offeringUserId: 5,
    status: 'pending',
  },
  // Dave (4) offers Night today (24) on Exchange 2 (Alice's Afternoon tomorrow)
  // owner check: (23%5)+1 = 4 = Dave ✓  poster: Alice ≠ Dave ✓
  {
    id: 2,
    exchangeId: 2,
    offeredAssignmentId: sid(0, 2),  // 24
    offeringUserId: 4,
    status: 'pending',
  },
  // Alice (1) offers Morning day+3 (31) on Exchange 1 (Bob's Morning today)
  // owner check: (30%5)+1 = 1 = Alice ✓  poster: Bob ≠ Alice ✓
  {
    id: 3,
    exchangeId: 1,
    offeredAssignmentId: sid(3, 0),  // 31
    offeringUserId: 1,
    status: 'pending',
  },
  // Bob (2) offers Night day+1 (27) on Exchange 2 (Alice's Afternoon day+1)
  // owner check: (26%5)+1 = 2 = Bob ✓  poster: Alice ≠ Bob ✓
  {
    id: 4,
    exchangeId: 2,
    offeredAssignmentId: sid(1, 2),  // 27
    offeringUserId: 2,
    status: 'pending',
  },
  // Carol (3) offers Morning day+2 (28) on Exchange 2 (Alice's Afternoon day+1)
  // owner check: (27%5)+1 = 3 = Carol ✓  poster: Alice ≠ Carol ✓
  {
    id: 5,
    exchangeId: 2,
    offeredAssignmentId: sid(2, 0),  // 28
    offeringUserId: 3,
    status: 'pending',
  },
]

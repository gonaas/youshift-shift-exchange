import type { SlotWithAssignment } from '@shift-exchange/types'

interface ShiftCardProps {
  data: SlotWithAssignment
  /** Highlight card if this slot belongs to the current user */
  isOwn?: boolean
  /** Optional action button rendered in the card footer */
  action?: React.ReactNode
  shiftType?: 'morning' | 'afternoon' | 'night'
}

const shiftTypeConfig = {
  morning: {
    card: 'bg-amber-50 border-amber-300',
    badge: 'bg-amber-100 text-amber-700',
    ownBadge: 'bg-amber-200 text-amber-800',
    footer: 'border-amber-100',
    icon: '🌅',
  },
  afternoon: {
    card: 'bg-sky-50 border-sky-300',
    badge: 'bg-sky-100 text-sky-700',
    ownBadge: 'bg-sky-200 text-sky-800',
    footer: 'border-sky-100',
    icon: '☀️',
  },
  night: {
    card: 'bg-indigo-950 border-indigo-700 text-indigo-100',
    badge: 'bg-indigo-800 text-indigo-200',
    ownBadge: 'bg-indigo-700 text-indigo-100',
    footer: 'border-indigo-800',
    icon: '🌙',
  },
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ShiftCard({ data, isOwn = false, action, shiftType }: ShiftCardProps) {
  const { slot, assignedUser } = data
  const theme = shiftType ? shiftTypeConfig[shiftType] : null

  const cardClass = theme
    ? `rounded-lg border p-4 shadow-sm transition-shadow hover:shadow-md ${theme.card}`
    : `rounded-lg border p-4 shadow-sm transition-shadow hover:shadow-md ${isOwn ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white'}`

  const labelClass = theme?.card.includes('indigo-950') ? 'font-semibold text-indigo-100' : 'font-semibold text-gray-800'
  const timeClass = theme?.card.includes('indigo-950') ? 'mt-1 text-xs text-indigo-300' : 'mt-1 text-xs text-gray-500'
  const assignedLabelClass = theme?.card.includes('indigo-950') ? 'mt-2 text-sm text-indigo-300' : 'mt-2 text-sm text-gray-600'
  const assignedNameClass = theme?.card.includes('indigo-950') ? 'font-medium text-indigo-100' : 'font-medium text-gray-900'

  return (
    <div className={cardClass}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={labelClass}>
            {theme && <span className="mr-1">{theme.icon}</span>}
            {slot.label}
          </p>
          <p className={timeClass}>
            {formatTime(slot.startTime)} → {formatTime(slot.endTime)}
          </p>
        </div>
        {isOwn && (
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${theme ? theme.ownBadge : 'bg-blue-100 text-blue-700'}`}>
            Your shift
          </span>
        )}
      </div>
      <p className={assignedLabelClass}>
        Assigned to:{' '}
        <span className={assignedNameClass}>
          {assignedUser?.name ?? 'Unassigned'}
        </span>
      </p>
      {action && (
        <div className={`mt-3 border-t pt-3 ${theme ? theme.footer : 'border-gray-100'}`}>
          {action}
        </div>
      )}
    </div>
  )
}

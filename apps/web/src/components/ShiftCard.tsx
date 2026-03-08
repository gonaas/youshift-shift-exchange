import type { SlotWithAssignment } from '@shift-exchange/types'

interface ShiftCardProps {
  data: SlotWithAssignment
  /** Highlight card if this slot belongs to the current user */
  isOwn?: boolean
  /** Optional action button rendered in the card footer */
  action?: React.ReactNode
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ShiftCard({ data, isOwn = false, action }: ShiftCardProps) {
  const { slot, assignedUser } = data

  return (
    <div
      className={`rounded-lg border p-4 shadow-sm transition-shadow hover:shadow-md ${
        isOwn ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-800">{slot.label}</p>
          <p className="mt-1 text-xs text-gray-500">
            {formatDateTime(slot.startTime)} → {formatDateTime(slot.endTime)}
          </p>
        </div>
        {isOwn && (
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
            Your shift
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Assigned to:{' '}
        <span className="font-medium text-gray-900">
          {assignedUser?.name ?? 'Unassigned'}
        </span>
      </p>
      {action && <div className="mt-3 border-t border-gray-100 pt-3">{action}</div>}
    </div>
  )
}

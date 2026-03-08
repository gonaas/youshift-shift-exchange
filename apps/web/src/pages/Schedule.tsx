import { trpc } from '../lib/trpc'
import ShiftCard from '../components/ShiftCard'

const CURRENT_USER_ID = 1 // matches server CURRENT_USER_ID

export default function Schedule() {
  const { data, isLoading, error } = trpc.shifts.list.useQuery()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        Loading schedule...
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

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Full Schedule</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((item) => (
          <ShiftCard
            key={item.slot.id}
            data={item}
            isOwn={item.assignment?.assignedUserId === CURRENT_USER_ID}
          />
        ))}
      </div>
    </div>
  )
}

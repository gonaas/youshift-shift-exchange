export function SkeletonRows() {
  return (
    <div className="space-y-6">
      {[0, 1, 2].map(i => (
        <div key={i} className="flex gap-4 animate-pulse">
          <div className="w-16 shrink-0 space-y-1.5">
            <div className="h-8 w-8 rounded bg-gray-200" />
            <div className="h-3 w-10 rounded bg-gray-100" />
          </div>
          <div className="flex-1 space-y-2">
            {[0, 1, 2].map(j => <div key={j} className="h-10 rounded-lg bg-gray-100" />)}
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  )
}

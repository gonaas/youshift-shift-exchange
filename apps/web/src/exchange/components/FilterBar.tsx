import { ROW_CONFIG, type FilterTab, type ShiftType } from '../domain/constants'

interface FilterBarProps {
  activeFilter: FilterTab
  onFilterChange: (f: FilterTab) => void
  weekOffset: number
  onWeekChange: (delta: number) => void
  typeFilter: Set<ShiftType>
  onTypeToggle: (t: ShiftType) => void
  counts: { total: number; mine: number; exchange: number }
  label: string
}

export function FilterBar({
  activeFilter, onFilterChange,
  weekOffset, onWeekChange,
  typeFilter, onTypeToggle,
  counts, label,
}: FilterBarProps) {
  const pillBase = 'px-3 py-1 rounded-full text-sm font-medium transition-colors'
  const pill = (f: FilterTab) =>
    `${pillBase} ${activeFilter === f ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-100'}`

  const typeChipColor: Record<ShiftType, string> = {
    morning:   'bg-amber-100 text-amber-700',
    afternoon: 'bg-sky-100 text-sky-700',
    night:     'bg-indigo-100 text-indigo-700',
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-full p-1">
        <button className={pill('all')}      onClick={() => onFilterChange('all')}>
          All <span className="ml-1 opacity-60">{counts.total}</span>
        </button>
        <button className={pill('mine')}     onClick={() => onFilterChange('mine')}>
          Mine <span className="ml-1 opacity-60">{counts.mine}</span>
        </button>
        <button className={pill('exchange')} onClick={() => onFilterChange('exchange')}>
          Exchange <span className="ml-1 opacity-60">{counts.exchange}</span>
        </button>
      </div>

      <div className="flex items-center gap-1 text-sm">
        <button onClick={() => onWeekChange(-1)} className="p-1 rounded hover:bg-gray-100 text-gray-500">‹</button>
        <span className="font-medium text-gray-700 min-w-[130px] text-center">{label}</span>
        <button onClick={() => onWeekChange(1)}  className="p-1 rounded hover:bg-gray-100 text-gray-500">›</button>
        {weekOffset !== 0 && (
          <button
            onClick={() => onWeekChange(-weekOffset)}
            className="ml-1 px-2 py-0.5 rounded text-xs border border-gray-300 text-gray-500 hover:bg-gray-50"
          >
            Today
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <span className="text-xs text-gray-400 mr-1">Shift</span>
        {(['morning', 'afternoon', 'night'] as ShiftType[]).map(t => (
          <button
            key={t}
            onClick={() => onTypeToggle(t)}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
              typeFilter.has(t) ? typeChipColor[t] : 'bg-gray-100 text-gray-400'
            }`}
          >
            {ROW_CONFIG[t].letter}
          </button>
        ))}
      </div>

      <span className="text-xs text-gray-400 hidden lg:inline">
        {counts.total} shifts · {counts.mine} mine · {counts.exchange} on exchange
      </span>
    </div>
  )
}

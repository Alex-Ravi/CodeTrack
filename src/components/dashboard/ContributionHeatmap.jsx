import { useMemo } from 'react'
import { computeHeatmapGrid } from '../../utils/analytics'

function getCellClass(count, isFuture) {
  if (isFuture) return 'bg-transparent border border-transparent'
  if (count <= 0) return 'bg-slate-800/70 hover:bg-slate-700'
  if (count === 1) return 'bg-emerald-900/90 hover:bg-emerald-800'
  if (count === 2) return 'bg-emerald-700/90 hover:bg-emerald-600'
  if (count === 3) return 'bg-emerald-500 hover:bg-emerald-400'
  return 'bg-emerald-300 hover:bg-emerald-200'
}

export default function ContributionHeatmap({ counts, longestStreak, currentStreak }) {
  const { columns, activeDays, totalContributions } = useMemo(
    () => computeHeatmapGrid(counts, 16),
    [counts]
  )

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-white">Consistency Heatmap</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {totalContributions} logged activities across {activeDays} active days (last 16 weeks)
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>
            Current: <strong className="text-orange-400">{currentStreak}d</strong>
          </span>
          <span>
            Best: <strong className="text-emerald-400">{longestStreak}d</strong>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5 min-w-full justify-between">
          {columns.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={
                    day.isFuture
                      ? ''
                      : `${day.label}: ${day.count} ${day.count === 1 ? 'activity' : 'activities'}`
                  }
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-[4px] transition ${getCellClass(
                    day.count,
                    day.isFuture
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 text-[11px] text-slate-500">
        <span>16 weeks ago</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-slate-800/70" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-900/90" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-700/90" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-500" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-300" />
          <span>More</span>
        </div>
      </div>
    </div>
  )
}

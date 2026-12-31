import { Code2 } from 'lucide-react'
import { useApp } from '../../context/useApp'

export default function PlatformOverview() {
  const { state, metrics } = useApp()
  const { leetcode, codeforces } = state.accounts
  const { easy, medium, hard } = metrics.difficulty
  const maxVal = Math.max(1, easy, medium, hard)

  return (
    <div className="h-full flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <div>
          <h3 className="text-sm font-semibold text-white">Platform Overview</h3>
          <p className="text-[11px] text-slate-400">Your coding progress</p>
        </div>
        <Code2 className="text-indigo-400 shrink-0" size={18} />
      </div>

      {/* Platform rows */}
      <div className="space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold text-amber-300 shrink-0">
              L
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">LeetCode</p>
              <p className="text-[10px] text-slate-400">Problems solved</p>
            </div>
          </div>
          <span className="text-sm font-semibold text-white">
            {leetcode.connected ? leetcode.stats.totalSolved : 0}
          </span>
        </div>

        <div className="h-px bg-slate-800" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold text-blue-300 shrink-0">
              C
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">Codeforces</p>
              <p className="text-[10px] text-slate-400">Problems solved</p>
            </div>
          </div>
          <span className="text-sm font-semibold text-white">
            {codeforces.connected ? codeforces.stats.totalSolved : 0}
          </span>
        </div>
      </div>

      <div className="h-px bg-slate-800 my-2 shrink-0" />

      {/* Difficulty bars — compact so no inner scrollbar ever appears */}
      <div className="space-y-2 shrink-0">
        {[
          { label: 'Easy', count: easy, color: 'bg-emerald-500' },
          { label: 'Medium', count: medium, color: 'bg-amber-500' },
          { label: 'Hard', count: hard, color: 'bg-rose-500' },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-400">{item.label}</span>
              <span className="font-medium text-slate-200">{item.count}</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full ${item.color} rounded-full transition-all duration-300`}
                style={{ width: `${Math.max(5, Math.round((item.count / maxVal) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

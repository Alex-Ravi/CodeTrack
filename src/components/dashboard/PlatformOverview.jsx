import { Code2 } from 'lucide-react'
import { useApp } from '../../context/useApp'

export default function PlatformOverview() {
  const { state, metrics } = useApp()
  const { leetcode, codeforces } = state.accounts
  const { easy, medium, hard } = metrics.difficulty
  const totalDifficulty = Math.max(1, easy + medium + hard)

  const platforms = [
    {
      name: 'LeetCode',
      letter: 'L',
      badgeClass: 'bg-amber-500/12 text-amber-300 ring-amber-500/25',
      handle: leetcode.connected && leetcode.handle ? `@${leetcode.handle}` : 'Not connected',
      solved: leetcode.connected ? leetcode.stats.totalSolved : 0,
    },
    {
      name: 'Codeforces',
      letter: 'C',
      badgeClass: 'bg-sky-500/12 text-sky-300 ring-sky-500/25',
      handle: codeforces.connected && codeforces.handle ? `@${codeforces.handle}` : 'Not connected',
      solved: codeforces.connected ? codeforces.stats.totalSolved : 0,
    },
  ]

  const distribution = [
    {
      label: 'Easy',
      count: easy,
      pct: Math.round((easy / totalDifficulty) * 100),
      barColor: 'bg-emerald-500',
      dotColor: 'bg-emerald-400',
      textColor: 'text-emerald-300',
    },
    {
      label: 'Medium',
      count: medium,
      pct: Math.round((medium / totalDifficulty) * 100),
      barColor: 'bg-amber-500',
      dotColor: 'bg-amber-400',
      textColor: 'text-amber-300',
    },
    {
      label: 'Hard',
      count: hard,
      pct: Math.round((hard / totalDifficulty) * 100),
      barColor: 'bg-rose-500',
      dotColor: 'bg-rose-400',
      textColor: 'text-rose-300',
    },
  ]

  return (
    <div className="h-full flex flex-col justify-between gap-3 rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/95 to-slate-900/75 p-4 sm:p-5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div>
          <h3 className="text-sm font-semibold text-white">Platform Overview</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Synced accounts &amp; difficulty split</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-indigo-500/12 ring-1 ring-indigo-500/20 flex items-center justify-center shrink-0">
          <Code2 className="text-indigo-300" size={16} />
        </div>
      </div>

      {/* Compact Platform Cards */}
      <div className="grid grid-cols-1 gap-2 shrink-0">
        {platforms.map((platform) => (
          <div
            key={platform.name}
            className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/50 border border-slate-800/70 px-3 py-2.5 transition-colors hover:border-slate-700/80"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-lg ring-1 flex items-center justify-center text-xs font-bold shrink-0 ${platform.badgeClass}`}
              >
                {platform.letter}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {platform.name}
                </p>
                <p className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">
                  {platform.handle}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-base font-bold text-white tabular-nums leading-none">
                {platform.solved}
              </span>
              <p className="text-[10px] text-slate-500 leading-tight mt-0.5">solved</p>
            </div>
          </div>
        ))}
      </div>

      {/* Difficulty Distribution */}
      <div className="rounded-xl bg-slate-950/50 border border-slate-800/70 p-3 shrink-0 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Difficulty Split
          </span>
          <span className="text-[11px] text-slate-500 tabular-nums">
            {easy + medium + hard} total
          </span>
        </div>

        {/* Segmented Proportion Bar */}
        <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-800/90 gap-0.5">
          {distribution.map((item) => (
            <div
              key={item.label}
              className={`${item.barColor} h-full first:rounded-l-full last:rounded-r-full transition-all duration-500`}
              style={{ width: `${(item.count / totalDifficulty) * 100}%` }}
              title={`${item.label}: ${item.count} (${item.pct}%)`}
            />
          ))}
        </div>

        {/* Breakdown Rows */}
        <div className="space-y-1.5">
          {distribution.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full ${item.dotColor} shrink-0`} />
                <span className="text-slate-300">{item.label}</span>
              </div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-semibold text-white">{item.count}</span>
                <span className={`text-[10px] font-medium w-8 text-right ${item.textColor}`}>
                  {item.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

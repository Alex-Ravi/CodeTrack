import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2 shadow-2xl backdrop-blur-md text-xs">
      <p className="text-[11px] font-medium text-slate-400">
        {item.label} · {item.date}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-white tabular-nums">
        {item.problems}{' '}
        <span className="text-xs font-normal text-indigo-300">
          {item.problems === 1 ? 'problem solved' : 'problems solved'}
        </span>
      </p>
    </div>
  )
}

export default function ActivityChart({ weeklySeries = [] }) {
  const summary = useMemo(() => {
    const total = weeklySeries.reduce((sum, d) => sum + (d.problems || 0), 0)
    const avg = weeklySeries.length > 0 ? (total / weeklySeries.length).toFixed(1) : '0.0'
    let peak = null
    for (const d of weeklySeries) {
      if (!peak || (d.problems || 0) > (peak.problems || 0)) {
        peak = d
      }
    }
    return {
      total,
      avg,
      peakLabel: peak && peak.problems > 0 ? `${peak.label} (${peak.problems})` : '—',
      peakDate: peak?.date || null,
    }
  }, [weeklySeries])

  return (
    <div className="h-full min-h-[240px] flex flex-col rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/95 to-slate-900/75 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3 shrink-0">
        <div>
          <h3 className="text-sm font-semibold text-white">Weekly Activity</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Problems solved over the last 7 days
          </p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 rounded-xl bg-slate-950/50 border border-slate-800/70 px-3 py-1.5 text-[11px]">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-400">Total</span>
            <span className="font-semibold text-white tabular-nums">{summary.total}</span>
          </div>
          <span className="h-3 w-px bg-slate-800" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-400">Avg</span>
            <span className="font-semibold text-slate-200 tabular-nums">{summary.avg}/d</span>
          </div>
          <span className="hidden sm:inline h-3 w-px bg-slate-800" />
          <div className="hidden sm:flex items-baseline gap-1.5">
            <span className="text-slate-400">Peak</span>
            <span className="font-semibold text-indigo-300 tabular-nums">{summary.peakLabel}</span>
          </div>
        </div>
      </div>

      <div className="w-full flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklySeries}
            margin={{ top: 10, right: 8, left: -24, bottom: 2 }}
            barCategoryGap="26%"
          >
            <defs>
              <linearGradient id="ctBarDefault" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818cf8" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.65} />
              </linearGradient>
              <linearGradient id="ctBarPeak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                <stop offset="55%" stopColor="#6366f1" stopOpacity={0.92} />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.78} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 4"
              stroke="#1e293b"
              strokeOpacity={0.8}
              vertical={false}
            />
            <XAxis
              dataKey="label"
              stroke="#64748b"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={{ stroke: '#1e293b' }}
              dy={6}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: 'rgba(99, 102, 241, 0.08)', radius: 8 }}
            />
            <Bar
              dataKey="problems"
              radius={[7, 7, 3, 3]}
              maxBarSize={38}
              animationDuration={500}
            >
              {weeklySeries.map((entry) => (
                <Cell
                  key={entry.date}
                  fill={
                    summary.peakDate === entry.date && entry.problems > 0
                      ? 'url(#ctBarPeak)'
                      : 'url(#ctBarDefault)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

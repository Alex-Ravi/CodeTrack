import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 shadow-xl text-xs">
      <p className="text-slate-300">{item.date}</p>
      <p className="font-semibold text-indigo-300">
        {item.problems} {item.problems === 1 ? 'problem' : 'problems'}
      </p>
    </div>
  )
}

export default function ActivityChart({ weeklySeries = [] }) {
  return (
    <div className="h-full min-h-[220px] flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-4">
      <div className="mb-2 shrink-0">
        <h3 className="text-sm font-semibold text-white">Weekly Activity</h3>
        <p className="text-xs text-slate-400 mt-0.5">Problems solved this week</p>
      </div>

      <div className="w-full flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklySeries}
            margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#94a3b8"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e293b', opacity: 0.45 }} />
            <Bar
              dataKey="problems"
              fill="#6366f1"
              radius={[5, 5, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

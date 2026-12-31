import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { AlertTriangle, Target, Plus, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useApp } from '../context/useApp'
import Modal from '../components/common/Modal'
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap'

const GOAL_METRICS = [
  { value: 'weekly_problems', label: 'Weekly Problems', unit: 'problems' },
  { value: 'monthly_problems', label: 'Monthly Problems', unit: 'problems' },
  { value: 'lc_rating', label: 'LeetCode Rating', unit: 'rating' },
  { value: 'cf_rating', label: 'Codeforces Rating', unit: 'rating' },
  { value: 'notes_count', label: 'Documented Notes', unit: 'notes' },
  { value: 'tracker_solved', label: 'Tracked Solved Total', unit: 'problems' },
]

function TopicTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-white">{d.topic}</p>
      <p className="text-slate-300 mt-0.5">
        Mastery: <strong className="text-indigo-300">{d.masteryScore}%</strong> ({d.level})
      </p>
      <p className="text-slate-400">
        Solved: {d.solved}/{d.total} · Avg attempts: {d.avgAttempts}
      </p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { state, metrics, addGoal, updateGoal, deleteGoal } = useApp()
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [newGoal, setNewGoal] = useState({
    title: '',
    metric: 'weekly_problems',
    target: 25,
    category: 'Custom',
  })

  const getMetricValue = (metric) => {
    switch (metric) {
      case 'weekly_problems':
        return metrics.weeklySolved
      case 'monthly_problems':
        return metrics.monthlySolved
      case 'lc_rating':
        return state.accounts.leetcode.connected ? state.accounts.leetcode.stats.rating : 0
      case 'cf_rating':
        return state.accounts.codeforces.connected ? state.accounts.codeforces.stats.rating : 0
      case 'notes_count':
        return metrics.notesCount
      case 'tracker_solved':
        return metrics.trackerSolved
      default:
        return 0
    }
  }

  const difficultyPie = [
    { name: 'Easy', value: metrics.difficulty.trackerEasy, color: '#10b981' },
    { name: 'Medium', value: metrics.difficulty.trackerMedium, color: '#f59e0b' },
    { name: 'Hard', value: metrics.difficulty.trackerHard, color: '#f43f5e' },
  ].filter((d) => d.value > 0)

  const handleCreateGoal = (e) => {
    e.preventDefault()
    if (!newGoal.title.trim()) return
    const meta = GOAL_METRICS.find((m) => m.value === newGoal.metric)
    addGoal({
      ...newGoal,
      unit: meta?.unit || 'items',
      target: Number(newGoal.target) || 10,
    })
    setNewGoal({ title: '', metric: 'weekly_problems', target: 25, category: 'Custom' })
    setGoalModalOpen(false)
  }

  const weakCount = metrics.topicStats.filter((t) => t.level === 'Weak').length
  const developingCount = metrics.topicStats.filter((t) => t.level === 'Developing').length
  const strongCount = metrics.topicStats.filter((t) => t.level === 'Strong').length

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top summary pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-rose-500/20 rounded-2xl p-4">
          <p className="text-xs text-rose-300 font-medium">Weak Topics</p>
          <p className="text-2xl font-bold text-white mt-1">{weakCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mastery score &lt; 52%</p>
        </div>
        <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-4">
          <p className="text-xs text-amber-300 font-medium">Developing</p>
          <p className="text-2xl font-bold text-white mt-1">{developingCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mastery score 52–74%</p>
        </div>
        <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4">
          <p className="text-xs text-emerald-300 font-medium">Strong Topics</p>
          <p className="text-2xl font-bold text-white mt-1">{strongCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mastery score ≥ 75%</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col min-h-[340px]">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">Topic Mastery Breakdown</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Scored from solve rate, retry attempts, revisit flags, and overdue revisions
            </p>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.topicStats}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  stroke="#64748b"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="topic"
                  width={130}
                  stroke="#64748b"
                  tick={{ fontSize: 11, fill: '#cbd5e1' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<TopicTooltip />} cursor={{ fill: '#1e293b', opacity: 0.5 }} />
                <Bar dataKey="masteryScore" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {metrics.topicStats.map((entry) => (
                    <Cell
                      key={entry.topic}
                      fill={
                        entry.level === 'Weak'
                          ? '#f43f5e'
                          : entry.level === 'Developing'
                            ? '#f59e0b'
                            : '#10b981'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Difficulty Donut */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="mb-3">
            <h3 className="text-base font-semibold text-white">Tracked Difficulty Mix</h3>
            <p className="text-xs text-slate-400 mt-0.5">Solved problems in your tracker</p>
          </div>
          <div className="flex-1 min-h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={difficultyPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {difficultyPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
            {difficultyPie.map((d) => (
              <div key={d.name}>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: d.color }}
                  />
                  {d.name}
                </div>
                <p className="text-sm font-bold text-white mt-0.5">{d.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 16-week consistency heatmap */}
      <ContributionHeatmap
        counts={metrics.counts}
        currentStreak={metrics.streak.current}
        longestStreak={metrics.streak.longest}
      />

      {/* Actionable Weak-Topic Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={17} className="text-amber-400" />
          <h3 className="text-base font-semibold text-white">Actionable Recommendations</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Topic</th>
                <th className="py-2.5 px-3">Health</th>
                <th className="py-2.5 px-3 text-center">Solved / Total</th>
                <th className="py-2.5 px-3 text-center">Avg Attempts</th>
                <th className="py-2.5 px-3">Next Step</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {metrics.topicStats.map((t) => (
                <tr key={t.topic} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 pr-3 font-medium text-slate-100 whitespace-nowrap">
                    {t.topic}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border font-semibold ${
                        t.level === 'Weak'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                          : t.level === 'Developing'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                      }`}
                    >
                      {t.level} · {t.masteryScore}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center text-slate-300 font-mono">
                    {t.solved}/{t.total}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-300 font-mono">
                    {t.avgAttempts}
                  </td>
                  <td className="py-3 px-3 text-slate-400">{t.recommendation}</td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <Link
                      to={`/problems?topic=${encodeURIComponent(t.topic)}`}
                      className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Practice <ArrowRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Goals Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-indigo-400" />
            <div>
              <h3 className="text-base font-semibold text-white">Preparation Goals</h3>
              <p className="text-xs text-slate-400">Live progress tied to your stats</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setGoalModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
          >
            <Plus size={14} /> Add Goal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.goals.map((g) => {
            const current = getMetricValue(g.metric)
            const pct = g.target > 0 ? Math.min(100, Math.round((current / g.target) * 100)) : 0
            const done = current >= g.target

            return (
              <div
                key={g.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                      {g.category}
                    </span>
                    <h4 className="text-sm font-semibold text-white mt-0.5 flex items-center gap-1.5">
                      {g.title}
                      {done && <CheckCircle2 size={14} className="text-emerald-400" />}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    className="p-1 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    aria-label="Delete goal"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-300 font-medium">
                      {current} / {g.target} {g.unit}
                    </span>
                    <span className={done ? 'text-emerald-400 font-semibold' : 'text-indigo-300 font-semibold'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        done ? 'bg-emerald-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Adjust target</span>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateGoal(g.id, { target: Math.max(1, g.target - (g.unit === 'rating' ? 25 : 5)) })}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => updateGoal(g.id, { target: g.target + (g.unit === 'rating' ? 25 : 5) })}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add goal modal */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Create Preparation Goal"
        subtitle="Track targets tied directly to your live dashboard metrics."
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Goal Title *</label>
            <input
              type="text"
              required
              value={newGoal.title}
              onChange={(e) => setNewGoal((g) => ({ ...g, title: e.target.value }))}
              placeholder="e.g., Hit 1950 on LeetCode"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Metric</label>
              <select
                value={newGoal.metric}
                onChange={(e) => setNewGoal((g) => ({ ...g, metric: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {GOAL_METRICS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Target Value</label>
              <input
                type="number"
                min="1"
                required
                value={newGoal.target}
                onChange={(e) => setNewGoal((g) => ({ ...g, target: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
            <input
              type="text"
              value={newGoal.category}
              onChange={(e) => setNewGoal((g) => ({ ...g, category: e.target.value }))}
              placeholder="Consistency, Contests, Retention..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setGoalModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white"
            >
              Create Goal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

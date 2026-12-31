import { useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Trophy, Plus, TrendingUp, TrendingDown, Trash2, Award } from 'lucide-react'
import { useApp } from '../context/useApp'
import Modal from '../components/common/Modal'
import EmptyState from '../components/common/EmptyState'
import { PlatformBadge } from '../components/common/Badge'
import { formatShortDate } from '../utils/analytics'

function RatingTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const c = payload[0].payload
  const delta = c.ratingAfter - c.ratingBefore
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-white">{c.name}</p>
      <p className="text-slate-400 mt-0.5">{formatShortDate(c.date)}</p>
      <p className="text-indigo-300 mt-1">
        Rating: <strong className="text-white">{c.ratingAfter}</strong> ({delta >= 0 ? `+${delta}` : delta})
      </p>
      <p className="text-slate-400">
        Solved: {c.solved}/{c.total} · Rank #{c.rank.toLocaleString()}
      </p>
    </div>
  )
}

export default function ContestsPage() {
  const { state, addContest, deleteContest } = useApp()
  const [platformTab, setPlatformTab] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    platform: 'LeetCode',
    name: '',
    date: new Date().toISOString().slice(0, 10),
    rank: '',
    solved: 3,
    total: 4,
    ratingBefore: '',
    ratingAfter: '',
    notes: '',
  })

  const sortedContests = useMemo(
    () => [...state.contests].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [state.contests]
  )

  const lcContests = useMemo(
    () => sortedContests.filter((c) => c.platform === 'LeetCode'),
    [sortedContests]
  )
  const cfContests = useMemo(
    () => sortedContests.filter((c) => c.platform === 'Codeforces'),
    [sortedContests]
  )

  const combinedChartData = useMemo(() => {
    return sortedContests.map((c) => ({
      ...c,
      dateLabel: formatShortDate(c.date).replace(/, \d{4}$/, ''),
      lcRating: c.platform === 'LeetCode' ? c.ratingAfter : null,
      cfRating: c.platform === 'Codeforces' ? c.ratingAfter : null,
    }))
  }, [sortedContests])

  const chartData =
    platformTab === 'Codeforces'
      ? cfContests.map((c) => ({
          ...c,
          dateLabel: formatShortDate(c.date).replace(/, \d{4}$/, ''),
          cfRating: c.ratingAfter,
        }))
      : platformTab === 'LeetCode'
        ? lcContests.map((c) => ({
            ...c,
            dateLabel: formatShortDate(c.date).replace(/, \d{4}$/, ''),
            lcRating: c.ratingAfter,
          }))
        : combinedChartData

  const visibleTable = useMemo(() => {
    const list =
      platformTab === 'All'
        ? sortedContests
        : sortedContests.filter((c) => c.platform === platformTab)
    return [...list].reverse()
  }, [platformTab, sortedContests])

  const insights = useMemo(() => {
    if (!sortedContests.length) return { avgSolved: '0', bestDelta: 0, totalContests: 0 }
    const avgSolved = (
      sortedContests.reduce((s, c) => s + (c.solved / Math.max(1, c.total)) * 100, 0) /
      sortedContests.length
    ).toFixed(0)
    const bestDelta = Math.max(
      ...sortedContests.map((c) => c.ratingAfter - c.ratingBefore)
    )
    return { avgSolved, bestDelta, totalContests: sortedContests.length }
  }, [sortedContests])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    addContest(form)
    setForm({
      platform: 'LeetCode',
      name: '',
      date: new Date().toISOString().slice(0, 10),
      rank: '',
      solved: 3,
      total: 4,
      ratingBefore: '',
      ratingAfter: '',
      notes: '',
    })
    setModalOpen(false)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* KPI summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">LeetCode Rating</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">
            {state.accounts.leetcode.stats.rating}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Peak: {state.accounts.leetcode.stats.maxRating}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">Codeforces Rating</p>
          <p className="text-2xl font-bold text-blue-300 mt-1">
            {state.accounts.codeforces.stats.rating}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {state.accounts.codeforces.stats.rank} · Peak {state.accounts.codeforces.stats.maxRating}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">Avg Contest Accuracy</p>
          <p className="text-2xl font-bold text-white mt-1">{insights.avgSolved}%</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Across {insights.totalContests} logged contests
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">Best Rating Jump</p>
            <Award size={15} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {insights.bestDelta >= 0 ? `+${insights.bestDelta}` : insights.bestDelta}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Single-contest gain</p>
        </div>
      </div>

      {/* Rating trend chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">Rating Trajectory</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {platformTab === 'All'
                ? 'LeetCode & Codeforces rating progression (mock data)'
                : `${platformTab} contest progression (mock data)`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
              {['All', 'LeetCode', 'Codeforces'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPlatformTab(tab)}
                  className={`px-3 py-1 rounded-md font-medium transition ${
                    platformTab === tab
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
            >
              <Plus size={14} /> Log Contest
            </button>
          </div>
        </div>

        <div className="h-[260px]">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <EmptyState
                icon={Trophy}
                title="No contest history yet"
                description={`Log a ${platformTab === 'All' ? 'LeetCode or Codeforces' : platformTab} contest to visualize your rating trajectory.`}
              />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#64748b"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  domain={['dataMin - 60', 'dataMax + 60']}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<RatingTooltip />} />
                {platformTab === 'All' && (
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
                )}
                {(platformTab === 'All' || platformTab === 'LeetCode') && (
                  <Line
                    type="monotone"
                    dataKey="lcRating"
                    name="LeetCode"
                    connectNulls
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#f59e0b' }}
                    activeDot={{ r: 6 }}
                  />
                )}
                {(platformTab === 'All' || platformTab === 'Codeforces') && (
                  <Line
                    type="monotone"
                    dataKey="cfRating"
                    name="Codeforces"
                    connectNulls
                    stroke="#60a5fa"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#60a5fa' }}
                    activeDot={{ r: 6 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Contest history table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={17} className="text-amber-400" />
          <h3 className="text-base font-semibold text-white">Contest History &amp; Retrospectives</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Contest</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-center">Solved</th>
                <th className="py-2.5 px-3 text-center">Rank</th>
                <th className="py-2.5 px-3 text-center">Rating Δ</th>
                <th className="py-2.5 px-3">Takeaway</th>
                <th className="py-2.5 pl-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {visibleTable.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6">
                    <EmptyState
                      icon={Trophy}
                      title="No contests logged"
                      description={`Add your first ${platformTab === 'All' ? 'LeetCode or Codeforces' : platformTab} contest to track rank, rating changes, and takeaways.`}
                      action={
                        <button
                          type="button"
                          onClick={() => setModalOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
                        >
                          <Plus size={14} /> Log Contest
                        </button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                visibleTable.map((c) => {
                const delta = c.ratingAfter - c.ratingBefore
                const positive = delta >= 0
                return (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 pr-3 min-w-[200px]">
                      <div className="font-medium text-slate-100">{c.name}</div>
                      <div className="mt-1">
                        <PlatformBadge value={c.platform} />
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {formatShortDate(c.date)}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-200">
                      {c.solved}/{c.total}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      #{c.rank.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          positive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {c.ratingAfter} ({positive ? `+${delta}` : delta})
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-400 max-w-xs truncate">
                      {c.notes || '—'}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteContest(c.id)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        aria-label="Delete contest"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log contest modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Contest Performance"
        subtitle="Record rank, rating delta, and what to improve next round."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Platform</label>
              <select
                value={form.platform}
                onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="Codeforces">Codeforces</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Contest Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Weekly Contest 430"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rank</label>
              <input
                type="number"
                value={form.rank}
                onChange={(e) => setForm((f) => ({ ...f, rank: e.target.value }))}
                placeholder="2400"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Solved</label>
              <input
                type="number"
                min="0"
                value={form.solved}
                onChange={(e) => setForm((f) => ({ ...f, solved: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Total Probs</label>
              <input
                type="number"
                min="1"
                value={form.total}
                onChange={(e) => setForm((f) => ({ ...f, total: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rating Before</label>
              <input
                type="number"
                value={form.ratingBefore}
                onChange={(e) => setForm((f) => ({ ...f, ratingBefore: e.target.value }))}
                placeholder="1742"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rating After</label>
              <input
                type="number"
                value={form.ratingAfter}
                onChange={(e) => setForm((f) => ({ ...f, ratingAfter: e.target.value }))}
                placeholder="1780"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Post-Contest Takeaway
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="What slowed you down? Which pattern should you revise?"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white"
            >
              Save Contest
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

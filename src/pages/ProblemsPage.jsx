import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  Search,
  Download,
  Star,
  ExternalLink,
  BookOpen,
  Pencil,
  Trash2,
  RotateCcw,
  Filter,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { DIFFICULTIES, PLATFORMS, STATUSES, TOPICS } from '../data/seedData'
import { DifficultyBadge, PlatformBadge } from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import ProblemModal from '../components/problems/ProblemModal'
import NoteDrawer from '../components/problems/NoteDrawer'
import { exportProblemsToCsv } from '../utils/storage'
import { formatRelativeDue } from '../utils/revision'

const DIFF_RANK = { Easy: 1, Medium: 2, Hard: 3 }

export default function ProblemsPage() {
  const { state, addProblem, updateProblem, deleteProblem, toggleStar, saveNote, clearNote, showToast } =
    useApp()
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('search') || ''
  const topicFilter = searchParams.get('topic') || 'All'

  const setSearch = (value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set('search', value)
        else next.delete('search')
        return next
      },
      { replace: true }
    )
  }

  const setTopicFilter = (value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value && value !== 'All') next.set('topic', value)
        else next.delete('topic')
        return next
      },
      { replace: true }
    )
  }
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [platformFilter, setPlatformFilter] = useState('All')
  const [starredOnly, setStarredOnly] = useState(false)
  const [sortBy, setSortBy] = useState('newest')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProblem, setEditingProblem] = useState(null)
  const [noteProblemId, setNoteProblemId] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = state.problems.filter((p) => {
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false
      if (statusFilter !== 'All' && p.status !== statusFilter) return false
      if (platformFilter !== 'All' && p.platform !== platformFilter) return false
      if (starredOnly && !p.starred) return false
      if (q) {
        const hay = `${p.title} ${p.topic} ${p.platform} ${p.platformId || ''} ${(p.tags || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return list.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      if (sortBy === 'difficulty') return DIFF_RANK[b.difficulty] - DIFF_RANK[a.difficulty]
      if (sortBy === 'attempts') return (b.attempts || 0) - (a.attempts || 0)
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
      return new Date(b.solvedAt || 0).getTime() - new Date(a.solvedAt || 0).getTime()
    })
  }, [state.problems, search, topicFilter, difficultyFilter, statusFilter, platformFilter, starredOnly, sortBy])

  const resetFilters = () => {
    setDifficultyFilter('All')
    setStatusFilter('All')
    setPlatformFilter('All')
    setStarredOnly(false)
    setSearchParams({})
  }

  const hasFilters =
    search ||
    topicFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'All' ||
    platformFilter !== 'All' ||
    starredOnly

  const activeNoteProblem = state.problems.find((p) => p.id === noteProblemId) || null

  const summary = useMemo(() => {
    const solved = filtered.filter((p) => p.status === 'Solved').length
    const revisit = filtered.filter((p) => p.status === 'Revisit').length
    return { total: filtered.length, solved, revisit }
  }, [filtered])

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Showing <strong className="text-white">{summary.total}</strong> of {state.problems.length}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
            Solved: <strong>{summary.solved}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300">
            Revisit: <strong>{summary.revisit}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportProblemsToCsv(filtered)
              showToast(`Exported ${filtered.length} problems to CSV`)
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProblem(null)
              setModalOpen(true)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm shadow-indigo-600/25 transition"
          >
            <Plus size={15} /> Add Problem
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, tag, or problem ID..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Topics</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStarredOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition ${
                starredOnly
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Star size={12} className={starredOnly ? 'fill-amber-300' : ''} /> Starred only
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <RotateCcw size={12} /> Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Recently Solved</option>
              <option value="difficulty">Difficulty (Hard first)</option>
              <option value="attempts">Most Attempts</option>
              <option value="rating">Highest Rating</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Filter}
          title="No problems match your filters"
          description="Try clearing a filter or add a new problem to start tracking."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-950/50">
                  <th className="py-3 pl-4 pr-2 w-8" />
                  <th className="py-3 px-3">Problem</th>
                  <th className="py-3 px-3">Topic</th>
                  <th className="py-3 px-3">Difficulty</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Revision</th>
                  <th className="py-3 px-3 text-center">Attempts</th>
                  <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {filtered.map((p) => {
                  const hasNote = Boolean(
                    p.note?.approach?.trim() || p.note?.mistakes?.trim() || p.note?.code?.trim()
                  )
                  const revLabel = p.revision?.mastered
                    ? 'Mastered'
                    : p.revision
                      ? formatRelativeDue(p.revision.nextReviewAt)
                      : '—'
                  const isOverdue = revLabel.includes('overdue')

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/35 transition">
                      <td className="py-3 pl-4 pr-2">
                        <button
                          type="button"
                          onClick={() => toggleStar(p.id)}
                          className="text-slate-500 hover:text-amber-400 transition"
                          aria-label={p.starred ? 'Unstar problem' : 'Star problem'}
                        >
                          <Star
                            size={15}
                            className={p.starred ? 'fill-amber-400 text-amber-400' : ''}
                          />
                        </button>
                      </td>

                      <td className="py-3 px-3 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-100">{p.title}</span>
                          {p.url && (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-500 hover:text-indigo-400 transition shrink-0"
                              aria-label="Open external problem"
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <PlatformBadge value={p.platform} />
                          {p.platformId && (
                            <span className="text-[11px] font-mono text-slate-500">
                              #{p.platformId}
                            </span>
                          )}
                          {p.rating && (
                            <span className="text-[11px] text-slate-500">~{p.rating}</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-300">
                        {p.topic}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <DifficultyBadge value={p.difficulty} />
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <select
                          value={p.status}
                          onChange={(e) => {
                            updateProblem(p.id, { status: e.target.value })
                            showToast(`Marked "${p.title}" as ${e.target.value}`)
                          }}
                          className="px-2 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs">
                        <span
                          className={
                            p.revision?.mastered
                              ? 'text-emerald-400 font-medium'
                              : isOverdue
                                ? 'text-rose-400 font-medium'
                                : revLabel === 'Due today'
                                  ? 'text-purple-300 font-medium'
                                  : 'text-slate-400'
                          }
                        >
                          {revLabel}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center text-xs text-slate-300 font-mono">
                        {p.attempts ?? 0}
                      </td>

                      <td className="py-3 pl-3 pr-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setNoteProblemId(p.id)}
                            title={hasNote ? 'View / edit note' : 'Add note'}
                            className={`p-1.5 rounded-lg transition ${
                              hasNote
                                ? 'text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20'
                                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
                            }`}
                          >
                            <BookOpen size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProblem(p)
                              setModalOpen(true)
                            }}
                            title="Edit problem"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProblem(p.id)}
                            title="Delete problem"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProblemModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProblem={editingProblem}
        onSave={(payload) => {
          if (editingProblem) {
            updateProblem(editingProblem.id, payload)
            showToast(`Updated "${payload.title}"`)
          } else {
            addProblem(payload)
          }
        }}
      />

      <NoteDrawer
        problem={activeNoteProblem}
        onClose={() => setNoteProblemId(null)}
        onSave={saveNote}
        onClear={clearNote}
      />
    </div>
  )
}

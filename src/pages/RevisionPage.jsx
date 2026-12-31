import { useMemo, useState } from 'react'
import {
  RefreshCcw,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarPlus,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import {
  REVISION_INTERVALS,
  formatRelativeDue,
  getRevisionBuckets,
} from '../utils/revision'
import { ComplexityBadge, DifficultyBadge, PlatformBadge } from '../components/common/Badge'
import Modal from '../components/common/Modal'
import EmptyState from '../components/common/EmptyState'
import { formatShortDate } from '../utils/analytics'

const CONFIDENCE_OPTIONS = [
  {
    key: 'again',
    label: 'Again',
    hint: 'Reset → 3d',
    style: 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30',
  },
  {
    key: 'hard',
    label: 'Hard',
    hint: 'Repeat stage',
    style: 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30',
  },
  {
    key: 'good',
    label: 'Good',
    hint: 'Next stage',
    style: 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border-indigo-500/30',
  },
  {
    key: 'easy',
    label: 'Easy',
    hint: 'Skip +2 stages',
    style: 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30',
  },
]

function StageStepper({ stageIndex = 0, mastered = false }) {
  return (
    <div className="flex items-center gap-1.5">
      {REVISION_INTERVALS.map((days, idx) => {
        const done = mastered || idx < stageIndex
        const active = !mastered && idx === stageIndex
        return (
          <span
            key={days}
            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
              done
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : active
                  ? 'bg-purple-500/20 text-purple-200 border-purple-500/40'
                  : 'bg-slate-800/60 text-slate-500 border-slate-800'
            }`}
          >
            {days}d
          </span>
        )
      })}
    </div>
  )
}

export default function RevisionPage() {
  const { state, reviewProblem, scheduleProblem, resetRevision } = useApp()
  const [activeTab, setActiveTab] = useState('queue')
  const [reviewingId, setReviewingId] = useState(null)
  const [showSolution, setShowSolution] = useState(false)

  const buckets = useMemo(() => getRevisionBuckets(state.problems), [state.problems])
  const queue = useMemo(() => [...buckets.overdue, ...buckets.due], [buckets])
  const unscheduled = useMemo(
    () => state.problems.filter((p) => !p.revision),
    [state.problems]
  )

  const reviewingProblem = state.problems.find((p) => p.id === reviewingId) || null

  const openReview = (id) => {
    setShowSolution(false)
    setReviewingId(id)
  }

  const tabs = [
    { id: 'queue', label: 'Due Queue', count: queue.length, accent: 'text-purple-300' },
    { id: 'upcoming', label: 'Upcoming', count: buckets.upcoming.length, accent: 'text-sky-300' },
    { id: 'mastered', label: 'Mastered', count: buckets.mastered.length, accent: 'text-emerald-300' },
    { id: 'unscheduled', label: 'Unscheduled', count: unscheduled.length, accent: 'text-slate-300' },
  ]

  const visibleList =
    activeTab === 'queue'
      ? queue
      : activeTab === 'upcoming'
        ? buckets.upcoming
        : activeTab === 'mastered'
          ? buckets.mastered
          : unscheduled

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Spaced-repetition summary banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-rose-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-rose-300 mb-1.5">
            <span>Overdue</span>
            <AlertCircle size={15} />
          </div>
          <p className="text-2xl font-bold text-white">{buckets.overdue.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Prioritize first</p>
        </div>

        <div className="bg-slate-900 border border-purple-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-purple-300 mb-1.5">
            <span>Due Today</span>
            <RefreshCcw size={15} />
          </div>
          <p className="text-2xl font-bold text-white">{buckets.due.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Active recall ready</p>
        </div>

        <div className="bg-slate-900 border border-sky-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-sky-300 mb-1.5">
            <span>Upcoming</span>
            <Clock size={15} />
          </div>
          <p className="text-2xl font-bold text-white">{buckets.upcoming.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Scheduled next 30d</p>
        </div>

        <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-emerald-300 mb-1.5">
            <span>Mastered</span>
            <CheckCircle2 size={15} />
          </div>
          <p className="text-2xl font-bold text-white">{buckets.mastered.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Completed 30d cycle</p>
        </div>
      </div>

      {/* Interval explanation */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          Spaced-repetition ladder: recall problems right before forgetting sets in.
        </div>
        <div className="flex items-center gap-2 text-xs">
          {REVISION_INTERVALS.map((d, i) => (
            <span key={d} className="inline-flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 font-semibold border border-slate-700">
                Day {d}
              </span>
              {i < REVISION_INTERVALS.length - 1 && <span className="text-slate-600">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                  isActive ? 'bg-white/20 text-white' : `bg-slate-800 ${tab.accent}`
                }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* List */}
      {visibleList.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={
            activeTab === 'queue'
              ? 'All caught up!'
              : activeTab === 'upcoming'
                ? 'No upcoming revisions scheduled'
                : activeTab === 'mastered'
                  ? 'No mastered problems yet'
                  : 'Every problem is scheduled'
          }
          description={
            activeTab === 'queue'
              ? 'Nice work! Check upcoming reviews or add solved problems to your revision cycle.'
              : 'Review consistently across 3/7/15/30-day intervals to build long-term retention.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleList.map((p) => {
            const dueText = p.revision ? formatRelativeDue(p.revision.nextReviewAt) : 'Not scheduled'
            const isOverdue = dueText.includes('overdue')

            return (
              <div
                key={p.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <PlatformBadge value={p.platform} />
                        <DifficultyBadge value={p.difficulty} />
                        <span className="text-xs text-slate-400">{p.topic}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-white">{p.title}</h3>
                    </div>

                    {p.revision && !p.revision.mastered && (
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                          isOverdue
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/25'
                            : dueText === 'Due today'
                              ? 'bg-purple-500/15 text-purple-300 border-purple-500/25'
                              : 'bg-sky-500/10 text-sky-300 border-sky-500/20'
                        }`}
                      >
                        {dueText}
                      </span>
                    )}
                  </div>

                  {p.revision && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <StageStepper stageIndex={p.revision.stageIndex} mastered={p.revision.mastered} />
                      <span className="text-[11px] text-slate-500">
                        {p.revision.reviewCount} review{p.revision.reviewCount === 1 ? '' : 's'}
                        {p.revision.lastReviewedAt
                          ? ` · Last: ${formatShortDate(p.revision.lastReviewedAt)}`
                          : ''}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                  {activeTab === 'unscheduled' ? (
                    <button
                      type="button"
                      onClick={() => scheduleProblem(p.id, 0)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
                    >
                      <CalendarPlus size={14} /> Schedule (3-day start)
                    </button>
                  ) : activeTab === 'mastered' ? (
                    <>
                      <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1.5">
                        <CheckCircle2 size={14} /> Retained past 30 days
                      </span>
                      <button
                        type="button"
                        onClick={() => resetRevision(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                      >
                        <RotateCcw size={13} /> Restart cycle
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] text-slate-500">
                        Next: {p.revision?.nextReviewAt ? formatShortDate(p.revision.nextReviewAt) : '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openReview(p.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white transition"
                      >
                        <RefreshCcw size={13} /> Review Now
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Active recall review modal */}
      <Modal
        open={Boolean(reviewingProblem)}
        onClose={() => setReviewingId(null)}
        title={reviewingProblem?.title || 'Review Problem'}
        subtitle={
          reviewingProblem
            ? `${reviewingProblem.topic} · ${reviewingProblem.difficulty} · Stage ${
                (reviewingProblem.revision?.stageIndex ?? 0) + 1
              } of 4`
            : ''
        }
        size="lg"
      >
        {reviewingProblem && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-slate-300">
              Try to recall the <strong className="text-white">approach</strong>,{' '}
              <strong className="text-white">key edge cases</strong>, and{' '}
              <strong className="text-white">time/space complexity</strong> before revealing your notes.
            </div>

            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 transition"
            >
              {showSolution ? <EyeOff size={14} /> : <Eye size={14} />}
              {showSolution ? 'Hide Notes' : 'Reveal Saved Approach & Mistakes'}
            </button>

            {showSolution && (
              <div className="space-y-3 p-4 rounded-xl bg-slate-950 border border-slate-800 animate-fade-in">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">
                    Approach
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {reviewingProblem.note?.approach || 'No approach note saved yet.'}
                  </p>
                </div>

                {reviewingProblem.note?.mistakes && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-1">
                      Mistakes to Avoid
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {reviewingProblem.note.mistakes}
                    </p>
                  </div>
                )}

                {(reviewingProblem.note?.timeComplexity ||
                  reviewingProblem.note?.spaceComplexity) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <ComplexityBadge label="Time" value={reviewingProblem.note.timeComplexity} />
                    <ComplexityBadge label="Space" value={reviewingProblem.note.spaceComplexity} />
                  </div>
                )}
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">
                How confident was your recall?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CONFIDENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      reviewProblem(reviewingProblem.id, opt.key)
                      setReviewingId(null)
                    }}
                    className={`flex flex-col items-center py-3 px-2 rounded-xl border transition ${opt.style}`}
                  >
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span className="text-[10px] opacity-80 mt-0.5">{opt.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

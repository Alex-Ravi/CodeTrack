import { useMemo, useState } from 'react'
import {
  Search,
  BookOpen,
  Plus,
  Copy,
  Download,
  AlertTriangle,
  Lightbulb,
  Pencil,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { TOPICS } from '../data/seedData'
import { ComplexityBadge, DifficultyBadge, PlatformBadge } from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import NoteDrawer from '../components/problems/NoteDrawer'
import { formatShortDate } from '../utils/analytics'

export default function NotesPage() {
  const { state, saveNote, clearNote, showToast } = useApp()
  const [search, setSearch] = useState('')
  const [topicFilter, setTopicFilter] = useState('All')
  const [onlyDocumented, setOnlyDocumented] = useState(true)
  const [activeNoteId, setActiveNoteId] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.problems
      .filter((p) => {
        const hasNote = Boolean(
          p.note?.approach?.trim() ||
            p.note?.mistakes?.trim() ||
            p.note?.takeaways?.trim() ||
            p.note?.code?.trim()
        )
        if (onlyDocumented && !hasNote) return false
        if (topicFilter !== 'All' && p.topic !== topicFilter) return false
        if (q) {
          const hay = `${p.title} ${p.topic} ${p.note?.approach || ''} ${p.note?.mistakes || ''} ${p.note?.takeaways || ''} ${p.note?.timeComplexity || ''}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort(
        (a, b) =>
          new Date(b.note?.updatedAt || b.solvedAt || 0).getTime() -
          new Date(a.note?.updatedAt || a.solvedAt || 0).getTime()
      )
  }, [state.problems, search, topicFilter, onlyDocumented])

  const exportMarkdown = () => {
    const lines = ['# CodeTrack DSA Notes', '']
    for (const p of filtered) {
      lines.push(`## ${p.title} (${p.platform} · ${p.difficulty})`)
      lines.push(`- **Topic:** ${p.topic}`)
      if (p.note?.timeComplexity) lines.push(`- **Time Complexity:** \`${p.note.timeComplexity}\``)
      if (p.note?.spaceComplexity) lines.push(`- **Space Complexity:** \`${p.note.spaceComplexity}\``)
      if (p.note?.approach) lines.push(`\n**Approach:** ${p.note.approach}`)
      if (p.note?.mistakes) lines.push(`\n**Mistakes / Edge Cases:** ${p.note.mistakes}`)
      if (p.note?.takeaways) lines.push(`\n**Key Takeaway:** ${p.note.takeaways}`)
      if (p.note?.code) lines.push(`\n\`\`\`js\n${p.note.code}\n\`\`\``)
      lines.push('\n---\n')
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'codetrack-dsa-notes.md'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    showToast('Exported notes as Markdown cheat sheet')
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      showToast('Code snippet copied')
    } catch {
      showToast('Could not access clipboard', 'error')
    }
  }

  const activeProblem = state.problems.find((p) => p.id === activeNoteId) || null

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            <strong className="text-white">{filtered.length}</strong> note
            {filtered.length === 1 ? '' : 's'} shown
          </span>
          <button
            type="button"
            onClick={() => setOnlyDocumented((v) => !v)}
            className={`px-2.5 py-1 rounded-lg border font-medium transition ${
              onlyDocumented
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            {onlyDocumented ? 'Documented only' : 'Showing all problems'}
          </button>
        </div>

        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition"
        >
          <Download size={14} /> Export Markdown
        </button>
      </div>

      {/* Search & Topic Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search approach, mistakes, complexity (e.g., O(log n)), or takeaways..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="md:col-span-4 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="All">All Topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No notes found"
          description="Document approaches, mistakes, and time/space complexities to build your interview cheat sheet."
          action={
            <button
              type="button"
              onClick={() => setOnlyDocumented(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
            >
              <Plus size={14} /> Show all problems to add notes
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-3.5 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <PlatformBadge value={p.platform} />
                    <DifficultyBadge value={p.difficulty} />
                    <span className="text-xs text-slate-400">{p.topic}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{p.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNoteId(p.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 shrink-0 transition"
                >
                  <Pencil size={12} /> Edit
                </button>
              </div>

              {(p.note?.timeComplexity || p.note?.spaceComplexity) && (
                <div className="flex flex-wrap gap-2">
                  <ComplexityBadge label="Time" value={p.note.timeComplexity} />
                  <ComplexityBadge label="Space" value={p.note.spaceComplexity} />
                </div>
              )}

              {p.note?.approach ? (
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">
                    Approach
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                    {p.note.approach}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No approach written yet.</p>
              )}

              {p.note?.mistakes && (
                <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-1 flex items-center gap-1">
                    <AlertTriangle size={11} /> Mistakes / Edge Cases
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{p.note.mistakes}</p>
                </div>
              )}

              {p.note?.takeaways && (
                <div className="flex items-start gap-2 text-xs text-amber-200/90 bg-amber-500/5 border border-amber-500/15 rounded-xl px-3 py-2">
                  <Lightbulb size={13} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>{p.note.takeaways}</span>
                </div>
              )}

              {p.note?.code && (
                <div className="relative rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => copyCode(p.note.code)}
                    className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] font-medium text-slate-300 transition"
                  >
                    <Copy size={11} /> Copy
                  </button>
                  <pre className="p-3 pr-16 text-[11px] font-mono text-emerald-200 overflow-x-auto leading-relaxed">
                    {p.note.code}
                  </pre>
                </div>
              )}

              <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  Updated: {p.note?.updatedAt ? formatShortDate(p.note.updatedAt) : 'Not saved'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <NoteDrawer
        problem={activeProblem}
        onClose={() => setActiveNoteId(null)}
        onSave={saveNote}
        onClear={clearNote}
      />
    </div>
  )
}

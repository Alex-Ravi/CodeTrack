import { useEffect, useState } from 'react'
import { X, Save, ExternalLink, Trash2 } from 'lucide-react'
import { DifficultyBadge, PlatformBadge } from '../common/Badge'

const COMPLEXITY_PRESETS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(V + E)']

function NoteDrawerContent({ problem, onClose, onSave, onClear }) {
  const [note, setNote] = useState(() => ({
    approach: problem.note?.approach || '',
    mistakes: problem.note?.mistakes || '',
    timeComplexity: problem.note?.timeComplexity || '',
    spaceComplexity: problem.note?.spaceComplexity || '',
    takeaways: problem.note?.takeaways || '',
    code: problem.note?.code || '',
  }))

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(problem.id, note)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <PlatformBadge value={problem.platform} />
              <DifficultyBadge value={problem.difficulty} />
              <span className="text-xs text-slate-400">{problem.topic}</span>
            </div>
            <h2 className="text-lg font-semibold text-white truncate">{problem.title}</h2>
            {problem.url && (
              <a
                href={problem.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-1"
              >
                Open problem <ExternalLink size={11} />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close note drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Approach &amp; Intuition
            </label>
            <textarea
              rows={4}
              value={note.approach}
              onChange={(e) => setNote((n) => ({ ...n, approach: e.target.value }))}
              placeholder="Explain the core idea, data structure, or invariant that solves this problem..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-rose-300 mb-1.5">
              Mistakes &amp; Edge Cases
            </label>
            <textarea
              rows={3}
              value={note.mistakes}
              onChange={(e) => setNote((n) => ({ ...n, mistakes: e.target.value }))}
              placeholder="What tripped you up? Off-by-one, overflow, wrong initial value, TLE cause..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-rose-500/70 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Time Complexity
              </label>
              <input
                type="text"
                value={note.timeComplexity}
                onChange={(e) => setNote((n) => ({ ...n, timeComplexity: e.target.value }))}
                placeholder="e.g., O(n log n)"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {COMPLEXITY_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNote((n) => ({ ...n, timeComplexity: c }))}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Space Complexity
              </label>
              <input
                type="text"
                value={note.spaceComplexity}
                onChange={(e) => setNote((n) => ({ ...n, spaceComplexity: e.target.value }))}
                placeholder="e.g., O(n)"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {COMPLEXITY_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNote((n) => ({ ...n, spaceComplexity: c }))}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Key Takeaway (Pattern Reminder)
            </label>
            <input
              type="text"
              value={note.takeaways}
              onChange={(e) => setNote((n) => ({ ...n, takeaways: e.target.value }))}
              placeholder="One-line mental cue to recall in an interview..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Code Snippet (optional)
            </label>
            <textarea
              rows={6}
              value={note.code}
              onChange={(e) => setNote((n) => ({ ...n, code: e.target.value }))}
              placeholder="// Paste the clean key snippet..."
              className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 resize-y leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                onClear(problem.id)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition"
            >
              <Trash2 size={14} /> Clear note
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
              >
                <Save size={15} /> Save Note
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function NoteDrawer({ problem, onClose, onSave, onClear }) {
  if (!problem) return null
  return (
    <NoteDrawerContent
      key={problem.id}
      problem={problem}
      onClose={onClose}
      onSave={onSave}
      onClear={onClear}
    />
  )
}

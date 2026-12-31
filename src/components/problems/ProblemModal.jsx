import { useState } from 'react'
import Modal from '../common/Modal'
import { DIFFICULTIES, PLATFORMS, STATUSES, TOPICS } from '../../data/seedData'

const EMPTY_FORM = {
  title: '',
  platform: 'LeetCode',
  platformId: '',
  url: '',
  topic: 'Arrays & Hashing',
  difficulty: 'Medium',
  status: 'Solved',
  attempts: 1,
  rating: '',
  tags: '',
  scheduleRevision: true,
}

function buildInitialForm(initialProblem) {
  if (!initialProblem) return EMPTY_FORM
  return {
    title: initialProblem.title || '',
    platform: initialProblem.platform || 'LeetCode',
    platformId: initialProblem.platformId || '',
    url: initialProblem.url || '',
    topic: initialProblem.topic || 'Arrays & Hashing',
    difficulty: initialProblem.difficulty || 'Medium',
    status: initialProblem.status || 'Todo',
    attempts: initialProblem.attempts ?? 1,
    rating: initialProblem.rating ?? '',
    tags: (initialProblem.tags || []).join(', '),
    scheduleRevision: Boolean(initialProblem.revision),
  }
}

function ProblemForm({ initialProblem, onSave, onClose }) {
  const [form, setForm] = useState(() => buildInitialForm(initialProblem))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return

    onSave({
      ...form,
      attempts: Number(form.attempts) || 0,
      rating: form.rating ? Number(form.rating) : null,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Problem Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g., Trapping Rain Water"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Problem # / ID</label>
          <input
            type="text"
            value={form.platformId}
            onChange={(e) => setForm((f) => ({ ...f, platformId: e.target.value }))}
            placeholder="e.g., 42 or 580C"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Platform</label>
          <select
            value={form.platform}
            onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Difficulty</label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Primary Topic</label>
          <select
            value={form.topic}
            onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Attempts</label>
          <input
            type="number"
            min="0"
            max="99"
            value={form.attempts}
            onChange={(e) => setForm((f) => ({ ...f, attempts: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Rating (optional)
          </label>
          <input
            type="number"
            min="800"
            max="3500"
            step="50"
            value={form.rating}
            onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
            placeholder="e.g., 1500"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">Problem URL</label>
        <input
          type="url"
          value={form.url}
          onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
          placeholder="https://leetcode.com/problems/..."
          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1">
          Tags (comma-separated)
        </label>
        <input
          type="text"
          value={form.tags}
          onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
          placeholder="e.g., monotonic-stack, two-pointers"
          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {!initialProblem && (
        <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={form.scheduleRevision}
            onChange={(e) => setForm((f) => ({ ...f, scheduleRevision: e.target.checked }))}
            className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
          />
          Add to smart revision scheduler (starts with 3-day interval)
        </label>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          {initialProblem ? 'Save Changes' : 'Add Problem'}
        </button>
      </div>
    </form>
  )
}

export default function ProblemModal({ open, onClose, initialProblem, onSave }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialProblem ? 'Edit Problem' : 'Add New Problem'}
      subtitle="Track platform metadata, difficulty, status, and spaced revision."
      size="lg"
    >
      {open && (
        <ProblemForm
          key={initialProblem?.id || 'new'}
          initialProblem={initialProblem}
          onSave={onSave}
          onClose={onClose}
        />
      )}
    </Modal>
  )
}

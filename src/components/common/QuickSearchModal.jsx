import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  LayoutDashboard,
  Code2,
  RefreshCcw,
  BookOpen,
  ChartNoAxesCombined,
  Trophy,
  Settings,
  ArrowRight,
} from 'lucide-react'
import { useApp } from '../../context/useApp'
import { DifficultyBadge } from './Badge'

const PAGE_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, hint: 'Overview & analytics' },
  { label: 'Problems', path: '/problems', icon: Code2, hint: 'Track & filter DSA problems' },
  { label: 'Revision', path: '/revision', icon: RefreshCcw, hint: '3/7/15/30-day scheduler' },
  { label: 'Notes', path: '/notes', icon: BookOpen, hint: 'Approaches & complexity notes' },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined, hint: 'Weak topics & goals' },
  { label: 'Contests', path: '/contests', icon: Trophy, hint: 'Rating trends & logs' },
  { label: 'Settings', path: '/settings', icon: Settings, hint: 'LC/CF handles & backup' },
]

function QuickSearchInner({ onClose }) {
  const { state } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return PAGE_ITEMS
    return PAGE_ITEMS.filter(
      (p) => p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q)
    )
  }, [query])

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return state.problems.slice(0, 5)
    return state.problems
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q) ||
          p.platform.toLowerCase().includes(q) ||
          (p.note?.approach || '').toLowerCase().includes(q)
      )
      .slice(0, 7)
  }, [query, state.problems])

  const go = (path) => {
    navigate(path)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, problems, topics, or notes..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-3">
          {filteredPages.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Pages
              </p>
              <div className="space-y-0.5">
                {filteredPages.map((page) => {
                  const Icon = page.icon
                  return (
                    <button
                      key={page.path}
                      type="button"
                      onClick={() => go(page.path)}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-sm text-slate-200 hover:bg-slate-800 transition"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={16} className="text-indigo-400" />
                        <span>{page.label}</span>
                        <span className="text-xs text-slate-500 hidden sm:inline">
                          {page.hint}
                        </span>
                      </span>
                      <ArrowRight size={14} className="text-slate-600" />
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {filteredProblems.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Problems
              </p>
              <div className="space-y-0.5">
                {filteredProblems.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go(`/problems?search=${encodeURIComponent(p.title)}`)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-slate-800 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-slate-200 truncate">{p.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {p.topic} · {p.platform}
                      </p>
                    </div>
                    <DifficultyBadge value={p.difficulty} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredPages.length === 0 && filteredProblems.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No results matching &quot;{query}&quot;.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function QuickSearchModal({ open, onClose }) {
  if (!open) return null
  return <QuickSearchInner onClose={onClose} />
}

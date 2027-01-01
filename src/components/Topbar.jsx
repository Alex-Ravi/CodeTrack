import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, Menu, Search, RefreshCcw, CheckCircle2, ChevronDown } from 'lucide-react'
import { useApp } from '../context/useApp'

const PAGE_META = {
  '/': { title: 'Welcome back!', subtitle: 'Keep learning. Keep improving.' },
  '/problems': { title: 'Problem Tracker', subtitle: 'Filter, manage, and track every problem you solve.' },
  '/revision': { title: 'Revision Scheduler', subtitle: 'Spaced repetition across 3, 7, 15, and 30-day intervals.' },
  '/notes': { title: 'Problem Notes', subtitle: 'Structured approaches, mistakes, and complexity insights.' },
  '/analytics': { title: 'Analytics & Goals', subtitle: 'Weak topics, consistency heatmap, and targets.' },
  '/contests': { title: 'Contest Analysis', subtitle: 'Monitor rating trajectory and post-contest takeaways.' },
  '/settings': { title: 'Settings', subtitle: 'Configure LeetCode & Codeforces handles and backups.' },
}

export default function Topbar({ onOpenMenu, onOpenSearch, compact = false }) {
  const { pathname } = useLocation()
  const { state, metrics } = useApp()
  const [notifOpen, setNotifOpen] = useState(false)

  const meta = PAGE_META[pathname] || PAGE_META['/']

  return (
    <header
      className={`shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 ${
        compact
          ? 'h-14 border-b border-slate-800/60 bg-slate-950/60 backdrop-blur-sm'
          : 'sticky top-0 z-30 h-16 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-white leading-tight truncate">
            {meta.title}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition"
          title="Quick search (Ctrl+K)"
          aria-label="Quick search"
        >
          <Search size={18} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {metrics.dueCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-400" />
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 mt-2 w-72 z-20 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3">
                {metrics.dueCount > 0 ? (
                  <Link
                    to="/revision"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs hover:bg-purple-500/15 transition"
                  >
                    <RefreshCcw size={14} className="text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-100 font-medium">
                        {metrics.dueCount} problem{metrics.dueCount > 1 ? 's' : ''} due for revision
                      </p>
                      <p className="text-slate-400 mt-0.5">Click to start review session.</p>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-emerald-300 p-2">
                    <CheckCircle2 size={14} /> All revisions caught up!
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <Link
          to="/settings"
          className="flex items-center gap-2.5 border-l border-slate-800 pl-3 hover:opacity-90 transition"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-semibold text-white">
            {state.user.avatarInitials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-medium text-white leading-tight">{state.user.name}</p>
            <p className="text-[11px] text-slate-400 leading-tight">{state.user.role}</p>
          </div>
          <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
        </Link>
      </div>
    </header>
  )
}

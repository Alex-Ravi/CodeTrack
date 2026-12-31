import { useRef, useState } from 'react'
import {
  RefreshCw,
  Unlink,
  Download,
  Upload,
  RotateCcw,
  User,
  Database,
  CheckCircle2,
  Info,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import { initialSeedState } from '../data/seedData'
import { exportToJson } from '../utils/storage'
import { formatRelativeTime } from '../utils/analytics'

export default function SettingsPage() {
  const {
    state,
    syncing,
    syncAccount,
    disconnectAccount,
    updateUserProfile,
    updatePreferences,
    importState,
    resetDemoData,
    showToast,
  } = useApp()

  const [lcHandle, setLcHandle] = useState(state.accounts.leetcode.handle)
  const [cfHandle, setCfHandle] = useState(state.accounts.codeforces.handle)
  const [name, setName] = useState(state.user.name)
  const [role, setRole] = useState(state.user.role)
  const fileRef = useRef(null)

  const handleImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (importState(parsed)) {
        if (parsed.accounts?.leetcode?.handle) setLcHandle(parsed.accounts.leetcode.handle)
        if (parsed.accounts?.codeforces?.handle) setCfHandle(parsed.accounts.codeforces.handle)
        if (parsed.user?.name) setName(parsed.user.name)
        if (parsed.user?.role) setRole(parsed.user.role)
      }
    } catch {
      showToast('Could not parse JSON backup file', 'error')
    } finally {
      e.target.value = ''
    }
  }

  const handleResetDemo = () => {
    resetDemoData()
    setLcHandle(initialSeedState.accounts.leetcode.handle)
    setCfHandle(initialSeedState.accounts.codeforces.handle)
    setName(initialSeedState.user.name)
    setRole(initialSeedState.user.role)
  }

  return (
    <div className="space-y-5 max-w-4xl animate-fade-in">
      {/* Phase 2 info notice */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200">
        <Info size={16} className="text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-white">Mock Account Sync Mode Active</p>
          <p className="text-indigo-200/80 mt-0.5 leading-relaxed">
            Configure any LeetCode or Codeforces handle below to simulate real-time syncing via{' '}
            <code className="px-1 py-0.5 rounded bg-slate-900/80 text-indigo-300">
              src/services/platformService.js
            </code>
            . In Phase 7, this adapter swaps cleanly to your Express + MongoDB backend API.
          </p>
        </div>
      </div>

      {/* Platform Integrations */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* LeetCode */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/25 flex items-center justify-center font-bold">
                LC
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">LeetCode</h3>
                <p className="text-[11px] text-slate-400">
                  {state.accounts.leetcode.connected
                    ? `Synced ${formatRelativeTime(state.accounts.leetcode.lastSyncedAt)}`
                    : 'Not connected'}
                </p>
              </div>
            </div>
            {state.accounts.leetcode.connected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <CheckCircle2 size={10} /> Connected
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">LeetCode Username</label>
            <input
              type="text"
              value={lcHandle}
              onChange={(e) => setLcHandle(e.target.value)}
              placeholder="e.g., neetcodes"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500/60"
            />
          </div>

          {state.accounts.leetcode.connected && (
            <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-xs">
              <div>
                <p className="text-slate-500">Solved</p>
                <p className="font-bold text-white mt-0.5">
                  {state.accounts.leetcode.stats.totalSolved}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Rating</p>
                <p className="font-bold text-amber-300 mt-0.5">
                  {state.accounts.leetcode.stats.rating}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Accept %</p>
                <p className="font-bold text-emerald-300 mt-0.5">
                  {state.accounts.leetcode.stats.acceptanceRate}%
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-auto">
            <button
              type="button"
              disabled={syncing.leetcode}
              onClick={() => syncAccount('leetcode', lcHandle)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition disabled:opacity-60"
            >
              <RefreshCw size={13} className={syncing.leetcode ? 'animate-spin' : ''} />
              {syncing.leetcode ? 'Syncing...' : 'Sync Account'}
            </button>
            {state.accounts.leetcode.connected && (
              <button
                type="button"
                onClick={() => disconnectAccount('leetcode')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                title="Disconnect LeetCode"
              >
                <Unlink size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Codeforces */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-500/25 flex items-center justify-center font-bold">
                CF
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Codeforces</h3>
                <p className="text-[11px] text-slate-400">
                  {state.accounts.codeforces.connected
                    ? `Synced ${formatRelativeTime(state.accounts.codeforces.lastSyncedAt)}`
                    : 'Not connected'}
                </p>
              </div>
            </div>
            {state.accounts.codeforces.connected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <CheckCircle2 size={10} /> Connected
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Codeforces Handle</label>
            <input
              type="text"
              value={cfHandle}
              onChange={(e) => setCfHandle(e.target.value)}
              placeholder="e.g., tourist"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500/60"
            />
          </div>

          {state.accounts.codeforces.connected && (
            <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-xs">
              <div>
                <p className="text-slate-500">Solved</p>
                <p className="font-bold text-white mt-0.5">
                  {state.accounts.codeforces.stats.totalSolved}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Rating</p>
                <p className="font-bold text-blue-300 mt-0.5">
                  {state.accounts.codeforces.stats.rating}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Rank</p>
                <p className="font-bold text-cyan-300 mt-0.5 truncate">
                  {state.accounts.codeforces.stats.rank}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-auto">
            <button
              type="button"
              disabled={syncing.codeforces}
              onClick={() => syncAccount('codeforces', cfHandle)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition disabled:opacity-60"
            >
              <RefreshCw size={13} className={syncing.codeforces ? 'animate-spin' : ''} />
              {syncing.codeforces ? 'Syncing...' : 'Sync Account'}
            </button>
            {state.accounts.codeforces.connected && (
              <button
                type="button"
                onClick={() => disconnectAccount('codeforces')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                title="Disconnect Codeforces"
              >
                <Unlink size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile & Preferences */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User size={17} className="text-indigo-400" />
          <h3 className="text-base font-semibold text-white">Profile &amp; Preferences</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Subtitle / Goal Label</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.preferences.autoScheduleOnSolve}
            onChange={(e) => updatePreferences({ autoScheduleOnSolve: e.target.checked })}
            className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
          />
          Automatically schedule a 3/7/15/30-day revision when marking a problem as Solved
        </label>

        <div>
          <button
            type="button"
            onClick={() => updateUserProfile({ name, role })}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
          >
            Save Profile
          </button>
        </div>
      </section>

      {/* Local Data Management */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database size={17} className="text-emerald-400" />
          <div>
            <h3 className="text-base font-semibold text-white">Local Data &amp; Backups</h3>
            <p className="text-xs text-slate-400">
              All data is persisted in localStorage until Phase 7 (MongoDB Atlas + REST API).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportToJson(state, 'codetrack-backup.json')
              showToast('Downloaded JSON backup')
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition"
          >
            <Download size={14} /> Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition"
          >
            <Upload size={14} /> Import JSON Backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-medium text-rose-300 transition"
          >
            <RotateCcw size={14} /> Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  )
}

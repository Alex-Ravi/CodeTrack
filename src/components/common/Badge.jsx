const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

const STATUS_STYLES = {
  Solved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Attempted: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  Revisit: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Todo: 'bg-slate-700/40 text-slate-300 border-slate-700',
}

const PLATFORM_STYLES = {
  LeetCode: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Codeforces: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
  Other: 'bg-slate-700/50 text-slate-300 border-slate-700',
}

export function DifficultyBadge({ value }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        DIFFICULTY_STYLES[value] || DIFFICULTY_STYLES.Medium
      }`}
    >
      {value}
    </span>
  )
}

export function StatusBadge({ value }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        STATUS_STYLES[value] || STATUS_STYLES.Todo
      }`}
    >
      {value}
    </span>
  )
}

export function PlatformBadge({ value }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        PLATFORM_STYLES[value] || PLATFORM_STYLES.Other
      }`}
    >
      {value}
    </span>
  )
}

export function ComplexityBadge({ label, value }) {
  if (!value) return null
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono bg-slate-800 text-slate-200 border border-slate-700">
      <span className="text-slate-400 font-sans">{label}:</span>
      {value}
    </span>
  )
}

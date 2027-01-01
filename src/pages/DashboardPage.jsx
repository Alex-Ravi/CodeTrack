import { Link } from 'react-router-dom'
import {
  Code2,
  Flame,
  Target,
  RefreshCcw,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import ActivityChart from '../components/dashboard/ActivityChart'
import PlatformOverview from '../components/dashboard/PlatformOverview'

export default function DashboardPage() {
  const { metrics } = useApp()

  const remainingWeekly = Math.max(0, metrics.weeklyTarget - metrics.weeklySolved)
  const weeklyGoalMet = remainingWeekly === 0

  const stats = [
    {
      title: 'Problems Solved',
      value: metrics.totalDisplayed,
      subtitle: 'Across all platforms',
      icon: Code2,
      iconColor: 'text-indigo-300',
      iconBg: 'bg-indigo-500/12 ring-indigo-500/20',
      accentHover: 'hover:border-indigo-500/35',
      to: '/problems',
    },
    {
      title: 'Current Streak',
      value: `${metrics.streak.current}`,
      unit: 'days',
      subtitle: `Best: ${metrics.streak.longest} days`,
      icon: Flame,
      iconColor: 'text-amber-300',
      iconBg: 'bg-amber-500/12 ring-amber-500/20',
      accentHover: 'hover:border-amber-500/35',
      to: '/analytics',
    },
    {
      title: 'Weekly Goal',
      value: `${metrics.weeklySolved}`,
      unit: `/ ${metrics.weeklyTarget}`,
      subtitle: weeklyGoalMet
        ? 'Weekly goal reached'
        : `${remainingWeekly} more to reach goal`,
      icon: Target,
      iconColor: 'text-emerald-300',
      iconBg: 'bg-emerald-500/12 ring-emerald-500/20',
      accentHover: 'hover:border-emerald-500/35',
      to: '/analytics',
    },
    {
      title: 'Due for Revision',
      value: metrics.dueCount,
      subtitle:
        metrics.overdueCount > 0
          ? `${metrics.overdueCount} overdue · review queue`
          : 'Problems waiting for review',
      icon: RefreshCcw,
      iconColor: 'text-purple-300',
      iconBg: 'bg-purple-500/12 ring-purple-500/20',
      accentHover: 'hover:border-purple-500/35',
      to: '/revision',
    },
  ]

  return (
    <div className="flex flex-col flex-1 lg:min-h-0 gap-3.5 animate-fade-in">
      {/* Row 1: 4 KPI Stat Cards */}
      <section className="shrink-0 grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.title}
              to={stat.to}
              className={`group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/95 to-slate-900/75 px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-900 ${stat.accentHover}`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 truncate">
                    {stat.title}
                  </p>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-white tabular-nums leading-none">
                      {stat.value}
                    </p>
                    {stat.unit && (
                      <span className="text-sm font-medium text-slate-400 tabular-nums">
                        {stat.unit}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className={`w-9 h-9 rounded-xl ${stat.iconBg} ring-1 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon size={17} className={stat.iconColor} strokeWidth={1.9} />
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <p className="text-[11px] text-slate-400 truncate">{stat.subtitle}</p>
                <ArrowUpRight
                  size={13}
                  className="text-slate-600 shrink-0 transition-all duration-200 group-hover:text-slate-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
            </Link>
          )
        })}
      </section>

      {/* Row 2: Weekly Activity + Platform Overview */}
      <section className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        <div className="lg:col-span-2 min-w-0 min-h-[240px] lg:min-h-0">
          <ActivityChart weeklySeries={metrics.weeklySeries} />
        </div>
        <div className="min-w-0 min-h-[240px] lg:min-h-0">
          <PlatformOverview />
        </div>
      </section>

      {/* Row 3: Today's Focus + Revision Reminder */}
      <section className="shrink-0 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          to="/analytics"
          className="group rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/95 to-slate-900/75 px-5 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/35 hover:bg-slate-900"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/12 ring-1 ring-indigo-500/20 flex items-center justify-center shrink-0">
                <Target className="text-indigo-300" size={15} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white leading-tight">Today&apos;s Focus</h3>
                <p className="text-[11px] text-slate-400">Weekly problem-solving goal</p>
              </div>
            </div>
            <span
              className={`text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full ring-1 ${
                weeklyGoalMet
                  ? 'bg-emerald-500/12 text-emerald-300 ring-emerald-500/25'
                  : 'bg-indigo-500/12 text-indigo-300 ring-indigo-500/25'
              }`}
            >
              {metrics.weeklyProgress}%
            </span>
          </div>

          <div className="h-2 bg-slate-800/90 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                weeklyGoalMet
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-500'
              }`}
              style={{ width: `${metrics.weeklyProgress}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-400 truncate">
              {weeklyGoalMet
                ? 'Target achieved — keep the momentum going.'
                : `Solve ${remainingWeekly} more problem${remainingWeekly === 1 ? '' : 's'} to hit your weekly target.`}
            </span>
            <span className="text-slate-500 group-hover:text-indigo-300 transition-colors font-medium inline-flex items-center gap-0.5 shrink-0">
              Analytics
              <ChevronRight size={13} />
            </span>
          </div>
        </Link>

        <Link
          to="/revision"
          className="group rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/95 to-slate-900/75 px-5 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-500/35 hover:bg-slate-900 flex items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-purple-500/12 ring-1 ring-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
              {metrics.dueCount > 0 ? (
                <Clock3 className="text-purple-300" size={15} />
              ) : (
                <CheckCircle2 className="text-emerald-300" size={15} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white leading-tight">Revision Reminder</h3>
                {metrics.overdueCount > 0 && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25">
                    {metrics.overdueCount} overdue
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-slate-200 mt-1">
                {metrics.dueCount > 0
                  ? `${metrics.dueCount} problem${metrics.dueCount === 1 ? '' : 's'} ready for review`
                  : 'All revisions caught up'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Spaced repetition cycle: 3 / 7 / 15 / 30 days.
              </p>
            </div>
          </div>

          <div
            className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-200 ${
              metrics.dueCount > 0
                ? 'bg-purple-500/15 text-purple-200 ring-1 ring-purple-500/30 group-hover:bg-purple-500/25 group-hover:text-white'
                : 'bg-slate-800/80 text-slate-300 ring-1 ring-slate-700/80 group-hover:bg-slate-800 group-hover:text-white'
            }`}
          >
            <span>{metrics.dueCount > 0 ? 'Review now' : 'View queue'}</span>
            <ChevronRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </div>
        </Link>
      </section>

      {/* Footer */}
      <p className="shrink-0 text-[11px] text-slate-500/80 text-center">
        Local workspace data · Mock LeetCode &amp; Codeforces sync
      </p>
    </div>
  )
}

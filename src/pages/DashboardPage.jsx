import { Link } from 'react-router-dom'
import {
  Code2,
  Flame,
  Target,
  RefreshCcw,
  Clock3,
  CheckCircle2,
} from 'lucide-react'
import { useApp } from '../context/useApp'
import ActivityChart from '../components/dashboard/ActivityChart'
import PlatformOverview from '../components/dashboard/PlatformOverview'

export default function DashboardPage() {
  const { metrics } = useApp()

  const remainingWeekly = Math.max(0, metrics.weeklyTarget - metrics.weeklySolved)

  const stats = [
    {
      title: 'Problems Solved',
      value: metrics.totalDisplayed,
      subtitle: 'Across all platforms',
      icon: Code2,
      color: 'text-indigo-400',
      to: '/problems',
    },
    {
      title: 'Current Streak',
      value: `${metrics.streak.current} Days`,
      subtitle: `Best: ${metrics.streak.longest} days`,
      icon: Flame,
      color: 'text-orange-400',
      to: '/analytics',
    },
    {
      title: 'Weekly Goal',
      value: `${metrics.weeklySolved} / ${metrics.weeklyTarget}`,
      subtitle:
        remainingWeekly > 0
          ? `${remainingWeekly} more to reach your goal`
          : 'Weekly goal reached!',
      icon: Target,
      color: 'text-emerald-400',
      to: '/analytics',
    },
    {
      title: 'Due for Revision',
      value: metrics.dueCount,
      subtitle: 'Problems waiting for review',
      icon: RefreshCcw,
      color: 'text-purple-400',
      to: '/revision',
    },
  ]

  return (
    <div className="flex flex-col flex-1 lg:min-h-0 gap-3 animate-fade-in">
      {/* Section Title */}
      <div className="shrink-0">
        <h3 className="text-base font-semibold text-white leading-tight">Overview</h3>
        <p className="text-xs text-slate-400">Here&apos;s your DSA progress at a glance.</p>
      </div>

      {/* Row 1: 4 Stat Cards */}
      <section className="shrink-0 grid grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.title}
              to={stat.to}
              className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <p className="text-xs text-slate-400 truncate">{stat.title}</p>
                <Icon size={17} className={`${stat.color} shrink-0`} />
              </div>
              <p className="text-xl font-bold text-white leading-tight">{stat.value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">{stat.subtitle}</p>
            </Link>
          )
        })}
      </section>

      {/* Row 2: Weekly Activity + Platform Overview (fills remaining height with zero scroll) */}
      <section className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 min-w-0 min-h-[220px] lg:min-h-0">
          <ActivityChart weeklySeries={metrics.weeklySeries} />
        </div>
        <div className="min-w-0 min-h-[220px] lg:min-h-0">
          <PlatformOverview />
        </div>
      </section>

      {/* Row 3: Today's Focus + Revision Reminder */}
      <section className="shrink-0 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Link
          to="/analytics"
          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 hover:border-slate-700 transition"
        >
          <div className="flex items-center gap-2 mb-2">
            <Target className="text-indigo-400" size={16} />
            <h3 className="text-sm font-semibold text-white">Today&apos;s Focus</h3>
          </div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300">Weekly problem-solving goal</span>
            <span className="font-semibold text-white">{metrics.weeklyProgress}%</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${metrics.weeklyProgress}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            {remainingWeekly > 0
              ? `Solve ${remainingWeekly} more problems to complete your weekly goal.`
              : 'Target achieved! Keep the momentum going.'}
          </p>
        </Link>

        <Link
          to="/revision"
          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 hover:border-slate-700 transition flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <Clock3 className="text-purple-400" size={16} />
              <h3 className="text-sm font-semibold text-white">Revision Reminder</h3>
            </div>
            <p className="text-xs font-medium text-slate-200">
              {metrics.dueCount > 0
                ? `${metrics.dueCount} problems need revision`
                : 'All revisions caught up'}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Keep your concepts fresh with 3/7/15/30-day review.
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-purple-500/15 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} className="text-purple-400" />
          </div>
        </Link>
      </section>

      {/* Footer */}
      <p className="shrink-0 text-[11px] text-slate-600 text-center">
        Local workspace data · Mock LeetCode &amp; Codeforces sync
      </p>
    </div>
  )
}

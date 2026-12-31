import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Code2,
  RefreshCcw,
  BookOpen,
  ChartNoAxesCombined,
  Trophy,
  Settings,
  X,
} from 'lucide-react'
import { useApp } from '../context/useApp'

const navigation = [
  { name: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { name: 'Problems', to: '/problems', icon: Code2 },
  { name: 'Revision', to: '/revision', icon: RefreshCcw, badgeKey: 'dueCount' },
  { name: 'Notes', to: '/notes', icon: BookOpen },
  { name: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Contests', to: '/contests', icon: Trophy },
]

export default function Sidebar({ mobileOpen, onClose }) {
  const { metrics } = useApp()

  const content = (
    <aside className="w-56 shrink-0 h-full bg-slate-900 border-r border-slate-800/90 px-4 py-5 flex flex-col">
      {/* Logo */}
      <div className="flex items-center justify-between mb-8 px-1">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Code2 size={18} className="text-white" />
          </div>
          <h1 className="text-lg font-bold text-white tracking-tight">CodeTrack</h1>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <p className="px-2 text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-2.5">
        Workspace
      </p>

      <nav className="flex flex-col gap-1">
        {navigation.map((item) => {
          const Icon = item.icon
          const badge = item.badgeKey === 'dueCount' ? metrics.dueCount : 0

          return (
            <NavLink
              key={item.name}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {item.name}
                  </span>
                  {badge > 0 && (
                    <span
                      className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom Settings */}
      <div className="mt-auto pt-4">
        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
            }`
          }
        >
          <Settings size={17} />
          Settings
        </NavLink>
      </div>
    </aside>
  )

  return (
    <>
      <div className="hidden lg:block h-screen sticky top-0">{content}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  )
}

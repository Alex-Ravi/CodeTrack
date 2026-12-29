import {
  LayoutDashboard,
  Code2,
  RefreshCcw,
  BookOpen,
  ChartNoAxesCombined,
  Trophy,
  Settings,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Problems", icon: Code2 },
  { name: "Revision", icon: RefreshCcw },
  { name: "Notes", icon: BookOpen },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Contests", icon: Trophy },
];

function Sidebar() {
  return (
    <aside className="w-64 shrink-0 min-h-screen bg-slate-900 border-r border-slate-800 p-5 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Code2 size={22} />
        </div>

        <h1 className="text-xl font-bold text-white">
          CodeTrack
        </h1>
      </div>

      {/* Navigation */}
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-4">
        Workspace
      </p>

      <nav className="flex flex-col gap-2">
        {navigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                index === 0
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="mt-auto">
        <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white">
          <Settings size={19} />
          Settings
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

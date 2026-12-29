
import { Bell, Search, ChevronDown } from "lucide-react";

function Topbar() {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
      <div>
        <h2 className="text-2xl font-bold text-white">
          Welcome back!
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Keep learning. Keep improving.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-white">
          <Search size={20} />
        </button>

        <button className="p-2 text-slate-400 hover:text-white">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
          <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-semibold">
            U
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">
              User
            </p>
            <p className="text-xs text-slate-400">
              DSA Learner
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-400" />
        </div>
      </div>
    </header>
  );
}

export default Topbar;

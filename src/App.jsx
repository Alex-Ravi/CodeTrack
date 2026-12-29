import {
  Code2,
  Flame,
  Target,
  RefreshCcw,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ActivityChart from "./components/dashboard/ActivityChart";

const stats = [
  {
    title: "Problems Solved",
    value: "248",
    subtitle: "Across all platforms",
    icon: Code2,
    color: "text-indigo-400",
  },
  {
    title: "Current Streak",
    value: "12 Days",
    subtitle: "Keep it going!",
    icon: Flame,
    color: "text-orange-400",
  },
  {
    title: "Weekly Goal",
    value: "18 / 25",
    subtitle: "7 more to reach your goal",
    icon: Target,
    color: "text-emerald-400",
  },
  {
    title: "Due for Revision",
    value: "8",
    subtitle: "Problems waiting for review",
    icon: RefreshCcw,
    color: "text-purple-400",
  },
];

function App() {
  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <main className="flex-1 min-w-0 px-5 py-4 md:px-8 md:py-5">
        <Topbar />

        {/* Page Heading */}
        <div className="mb-5">
          <h2 className="text-2xl font-bold">Overview</h2>
          <p className="text-sm text-slate-400 mt-1">
            Here's your DSA progress at a glance.
          </p>
        </div>

        {/* Statistics Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-5 mb-5">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="min-w-0 bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <p className="text-sm text-slate-400">
                    {stat.title}
                  </p>

                  <Icon size={21} className={stat.color} />
                </div>

                <h3 className="text-2xl font-bold mb-2">
                  {stat.value}
                </h3>

                <p className="text-xs text-slate-500">
                  {stat.subtitle}
                </p>
              </div>
            );
          })}
        </section>

        {/* Main Dashboard Grid */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
          {/* Weekly Activity */}
          <div className="xl:col-span-2 min-w-0">
            <ActivityChart />
          </div>

          {/* Platform Overview */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-lg">
                  Platform Overview
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Your coding progress
                </p>
              </div>

              <Code2 className="text-indigo-400" size={22} />
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center font-bold">
                    L
                  </div>

                  <div>
                    <p className="font-medium">LeetCode</p>
                    <p className="text-xs text-slate-400">
                      Problems solved
                    </p>
                  </div>
                </div>

                <span className="font-semibold">186</span>
              </div>

              <div className="h-px bg-slate-800" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center font-bold">
                    C
                  </div>

                  <div>
                    <p className="font-medium">Codeforces</p>
                    <p className="text-xs text-slate-400">
                      Problems solved
                    </p>
                  </div>
                </div>

                <span className="font-semibold">62</span>
              </div>

              <div className="h-px bg-slate-800" />

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Easy</span>
                  <span>105</span>
                </div>

                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-[65%] bg-emerald-500 rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Medium</span>
                  <span>108</span>
                </div>

                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-[70%] bg-yellow-500 rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Hard</span>
                  <span>35</span>
                </div>

                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-[35%] bg-rose-500 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Today's Focus and Revision Reminder */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Today's Focus */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Target className="text-indigo-400" size={20} />
              <h3 className="font-semibold">Today's Focus</h3>
            </div>

            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-300">
                Weekly problem-solving goal
              </span>

              <span className="text-sm font-semibold">72%</span>
            </div>

            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full w-[72%] bg-indigo-500 rounded-full" />
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Solve 7 more problems to complete your weekly goal.
            </p>
          </div>

          {/* Revision Reminder */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock3 className="text-purple-400" size={20} />
              <h3 className="font-semibold">Revision Reminder</h3>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">
                  8 problems need revision
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  Keep your concepts fresh.
                </p>
              </div>

              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="text-purple-400" />
              </div>
            </div>
          </div>

        </section>

        <p className="text-xs text-slate-600 mt-5 text-center">
          Demo dashboard data · Account integration coming soon
        </p>
      </main>
    </div>
  );
}

export default App;

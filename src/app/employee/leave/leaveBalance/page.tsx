"use client";

import { useState } from "react";
import { Download, ChevronDown, Plus, Calendar, ShieldCheck } from "lucide-react";


type LeaveCard = {
  title: string;
  granted: number;
  balance: number;
  unit?: string;
};

const leaveData: LeaveCard[] = [
  { title: "Intern Leave", granted: 0, balance: 0 },
  { title: "Sick Leave", granted: 12, balance: 8 },
  { title: "Earned Leave", granted: 15, balance: 10 },
  { title: "Comp-Off", granted: 2, balance: 1 },
  { title: "Work From Home", granted: 24, balance: 18 },
  { title: "Restricted Holiday", granted: 3, balance: 2 },
  { title: "Loss Of Pay", granted: 0, balance: 0 },
];

export default function LeavePage() {
  const [year, setYear] = useState("2026");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 antialiased">
      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Page Header & Top Controls */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Leave Balances
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Overview of your allocated leave quotas and available balances.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Year Select Dropdown */}
            <div className="relative">
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="h-9 w-28 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* Download Report Button */}
            <button
              type="button"
              aria-label="Download leave report"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:bg-slate-100"
            >
              <Download size={14} className="text-slate-500" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* Apply Primary Button */}
            <button
              type="button"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
            >
              <Plus size={15} />
              <span>Apply Leave</span>
            </button>
          </div>
        </div>

        {/* Leave Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {leaveData.map((leave) => (
            <div
              key={leave.title}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md"
            >
              {/* Header Details */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-semibold text-slate-700">
                  {leave.title}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                  Granted: {leave.granted}
                </span>
              </div>

              {/* Balance Counter */}
              <div className="my-6 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  {leave.balance}
                </span>
                <span className="mt-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Available Days
                </span>
              </div>

              {/* Visual Indicator Footer */}
              <div className="mt-auto pt-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{
                      width: leave.granted > 0 ? `${(leave.balance / leave.granted) * 100}%` : "0%",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/60 bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck size={14} />
            <span>App Version: main-2360</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="transition hover:text-slate-800 hover:underline"
            >
              Privacy Policy
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              className="transition hover:text-slate-800 hover:underline"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
"use client";

import { useState } from "react";
import {
  Download,
  ChevronDown,
  Plus,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { useMyLeaveBalances } from "@/hooks/useLeaveBalances";
import type { LeaveBalance, LeaveCategory } from "@/types/leave";

/* =========================================================
   COLOR MAP PER LEAVE CATEGORY
========================================================= */

const categoryColorMap: Record<string, string> = {
  SICK: "bg-amber-500",
  EARNED: "bg-emerald-500",
  PERSONAL: "bg-blue-500",
  RESTRICTED: "bg-purple-500",
  LOSS_OF_PAY: "bg-red-400",
  MATERNITY: "bg-pink-500",
  PATERNITY: "bg-indigo-500",
  COMP_OFF: "bg-teal-500",
  OTHER: "bg-slate-400",
};

function getCategoryColor(category?: LeaveCategory): string {
  if (!category) return "bg-blue-500";
  return categoryColorMap[category] || "bg-blue-500";
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function LeaveBalancePage() {
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const {
    data: balances = [],
    isLoading,
    isError,
    error,
  } = useMyLeaveBalances(year);

  const years = Array.from({ length: 4 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50 text-slate-800 antialiased">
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
                onChange={(e) => setYear(Number(e.target.value))}
                className="h-9 w-28 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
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
            <a
              href="/employee/leave/leaveApply"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
            >
              <Plus size={15} />
              <span>Apply Leave</span>
            </a>
          </div>
        </div>

        {/* Error State */}
        {isError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  Failed to load leave balances
                </p>
                <p className="mt-1 text-xs text-red-600">
                  {error?.message || "Please try again later."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <p className="mt-3 text-sm text-slate-500">Loading leave balances...</p>
          </div>
        ) : balances.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <ShieldCheck className="h-7 w-7 text-slate-400" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No Leave Balances Found
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              No leave balances have been assigned for {year}. Contact your administrator to set up leave policies.
            </p>
          </div>
        ) : (
          /* Leave Cards Grid */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {balances.map((balance: LeaveBalance) => (
              <LeaveBalanceCard key={balance.id} balance={balance} />
            ))}
          </div>
        )}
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
            <span className="text-slate-300">&bull;</span>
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

/* =========================================================
   LEAVE BALANCE CARD COMPONENT
========================================================= */

function LeaveBalanceCard({ balance }: { balance: LeaveBalance }) {
  const allocated = Number(balance.allocated);
  const used = Number(balance.used);
  const pending = Number(balance.pending);
  const remaining = Number(balance.remaining);
  const leaveName = balance.leaveType?.name || "Leave";
  const leaveCode = balance.leaveType?.code || "";
  const color = getCategoryColor(balance.leaveType?.category);
  const percentage = allocated > 0 ? (used / allocated) * 100 : 0;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      {/* Header Details */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">
            {leaveName}
          </span>
          {leaveCode && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">
              {leaveCode}
            </span>
          )}
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
          Granted: {allocated}
        </span>
      </div>

      {/* Balance Counter */}
      <div className="my-6 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
          {remaining}
        </span>
        <span className="mt-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
          Available Days
        </span>
      </div>

      {/* Breakdown */}
      <div className="mb-3 flex items-center justify-between text-[10px] text-slate-400">
        <span>Used: {used}</span>
        <span>Pending: {pending}</span>
        <span>Total: {allocated}</span>
      </div>

      {/* Visual Indicator Footer */}
      <div className="mt-auto pt-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full transition-all duration-300 ${color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}

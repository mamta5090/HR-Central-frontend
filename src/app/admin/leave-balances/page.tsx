"use client";

import { useMemo, useState } from "react";

import {
  Search,
  Wallet,
  Users,
  CalendarDays,
} from "lucide-react";

import { useLeaveBalances } from "@/hooks/useLeaveBalances";

import { LeaveBalance } from "@/types/leave";

export default function LeaveBalancesPage() {
  const currentYear = new Date().getFullYear();

  const [year, setYear] = useState(currentYear);
  const [search, setSearch] = useState("");

  const { data: balances = [], isLoading, isError } =
    useLeaveBalances(year);

  const years = useMemo(() => {
    const set = new Set<number>(
      balances.map((b) => b.year)
    );

    set.add(currentYear);

    return Array.from(set).sort((a, b) => b - a);
  }, [balances, currentYear]);

  const filtered = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return balances;

    return balances.filter(
      (b) =>
        b.employee?.name.toLowerCase().includes(value) ||
        b.employee?.email.toLowerCase().includes(value) ||
        b.leaveType?.name.toLowerCase().includes(value) ||
        b.leaveType?.code.toLowerCase().includes(value)
    );
  }, [balances, search]);

  const totalAllocated = balances.reduce(
    (sum, b) => sum + (b.allocated || 0),
    0
  );

  const totalRemaining = balances.reduce(
    (sum, b) => sum + (b.remaining || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-8xl">
        {/* HEADER */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Leave Balances
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Employee leave allocations and remaining balances
            </p>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays
              size={16}
              className="text-gray-400"
            />

            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* STATS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Records
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {balances.length}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                <Wallet size={19} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Allocated
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {totalAllocated}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Remaining
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {totalRemaining}
            </p>
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-4">
            <div className="relative max-w-md">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or leave type..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Employee
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Leave Type
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Allocated
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Used
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Pending
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Remaining
                  </th>
                </tr>
              </thead>

              <tbody>
                {isLoading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-gray-500"
                    >
                      Loading balances...
                    </td>
                  </tr>
                )}

                {!isLoading && isError && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-red-500"
                    >
                      Failed to load balances.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center"
                      >
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                          <Users size={21} />
                        </div>

                        <p className="mt-3 text-sm font-medium text-gray-700">
                          No balances found
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Initialize balances from a leave policy to
                          populate this list.
                        </p>
                      </td>
                    </tr>
                  )}

                {!isLoading &&
                  !isError &&
                  filtered.map((balance: LeaveBalance) => (
                    <tr
                      key={balance.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                            <Users size={16} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {balance.employee?.name ||
                                "Unknown"}
                            </p>

                            <p className="text-xs text-gray-400">
                              {balance.employee?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-700">
                          {balance.leaveType?.name || "Unknown"}
                        </p>

                        <span className="text-xs text-gray-400">
                          {balance.leaveType?.code}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {balance.allocated}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {balance.used}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {balance.pending}
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-900">
                          {balance.remaining}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

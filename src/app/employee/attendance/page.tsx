"use client";

import { useState } from "react";
import { useMyAttendance } from "@/hooks/useAttendance";
import type { AttendanceStatus } from "@/types/attendance";

const statusLabels: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  HALF_DAY: "Half Day",
  LATE: "Late",
  ON_LEAVE: "On Leave",
};

const formatMonth = (month: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    new Date(`${month}-01T12:00:00Z`)
  );

const formatTime = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(value))
    : "—";

const formatMinutes = (minutes: number) =>
  `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

const moveMonth = (month: string, amount: number) => {
  const [year, value] = month.split("-").map(Number);
  const next = new Date(Date.UTC(year, value - 1 + amount, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
};

export default function MyAttendancePage() {
  const [month, setMonth] = useState("");
  const { data, isLoading, isError } = useMyAttendance(month || undefined);
  const activeMonth = data?.month ?? month;
  const recordDates = new Set(data?.items.map((item) => item.attendanceDate) ?? []);
  const leaveRows = (data?.leaveDates ?? [])
    .filter((date) => !recordDates.has(date))
    .map((date) => ({
      attendanceDate: date,
      checkInAt: null,
      checkOutAt: null,
      workingMinutes: 0,
      status: "ON_LEAVE" as const,
      notes: null,
    }));
  const rows = [...(data?.items ?? []), ...leaveRows].sort((a, b) =>
    b.attendanceDate.localeCompare(a.attendanceDate)
  );
  const summary = data?.summary;

  return (
    <main className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Attendance</h1>
          <p className="mt-1 text-sm text-slate-500">Review your attendance and working time.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!activeMonth}
            onClick={() => setMonth(moveMonth(activeMonth, -1))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="min-w-32 text-center text-sm font-medium text-slate-700">
            {activeMonth ? formatMonth(activeMonth) : "Loading"}
          </span>
          <button
            type="button"
            disabled={!activeMonth}
            onClick={() => setMonth(moveMonth(activeMonth, 1))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </header>

      {summary && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Present", summary.present],
            ["Late", summary.late],
            ["Half Day", summary.halfDay],
            ["Absent", summary.absent],
            ["On Leave", summary.onLeave],
            ["Working Time", formatMinutes(summary.workingMinutes)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
            </div>
          ))}
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading attendance...</p>
        ) : isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load attendance.</p>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No attendance records for this month.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Check in</th>
                  <th className="px-5 py-3">Check out</th>
                  <th className="px-5 py-3">Working time</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.attendanceDate}>
                    <td className="px-5 py-4 font-medium text-slate-800">{row.attendanceDate}</td>
                    <td className="px-5 py-4 text-slate-600">{formatTime(row.checkInAt)}</td>
                    <td className="px-5 py-4 text-slate-600">{formatTime(row.checkOutAt)}</td>
                    <td className="px-5 py-4 text-slate-600">{formatMinutes(row.workingMinutes)}</td>
                    <td className="px-5 py-4 text-slate-700">{statusLabels[row.status]}</td>
                    <td className="px-5 py-4 text-slate-500">{row.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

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

const statusStyles: Record<AttendanceStatus, string> = {
  PRESENT: "bg-emerald-100 text-emerald-800",
  ABSENT: "bg-red-100 text-red-800",
  HALF_DAY: "bg-amber-100 text-amber-800",
  LATE: "bg-orange-100 text-orange-800",
  ON_LEAVE: "bg-blue-100 text-blue-800",
};

const formatMonth = (month: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    new Date(`${month}-01T12:00:00Z`)
  );

const moveMonth = (month: string, amount: number) => {
  const [year, value] = month.split("-").map(Number);
  const next = new Date(Date.UTC(year, value - 1 + amount, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
};

export default function AttendanceCalendarPage() {
  const [month, setMonth] = useState("");
  const { data, isLoading, isError } = useMyAttendance(month || undefined);
  const activeMonth = data?.month ?? month;
  const records = new Map((data?.items ?? []).map((item) => [item.attendanceDate, item]));
  const leaveDates = new Set(data?.leaveDates ?? []);
  const [year, monthNumber] = activeMonth.split("-").map(Number);
  const firstDay = activeMonth ? new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() : 0;
  const daysInMonth = activeMonth ? new Date(Date.UTC(year, monthNumber, 0)).getUTCDate() : 0;

  return (
    <main className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Attendance Calendar</h1>
          <p className="mt-1 text-sm text-slate-500">Monthly view of recorded attendance and approved leave.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" disabled={!activeMonth} onClick={() => setMonth(moveMonth(activeMonth, -1))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40">Previous</button>
          <span className="min-w-32 text-center text-sm font-medium text-slate-700">{activeMonth ? formatMonth(activeMonth) : "Loading"}</span>
          <button type="button" disabled={!activeMonth} onClick={() => setMonth(moveMonth(activeMonth, 1))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-40">Next</button>
        </div>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading attendance calendar...</p>
        ) : isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load attendance calendar.</p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-slate-500">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="py-2">{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDay }, (_, index) => <div key={`empty-${index}`} />)}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const date = `${activeMonth}-${String(day).padStart(2, "0")}`;
                const record = records.get(date);
                const status = record?.status ?? (leaveDates.has(date) ? "ON_LEAVE" : null);
                return (
                  <div key={date} className="min-h-20 rounded-lg border border-slate-100 p-2">
                    <span className="text-xs font-medium text-slate-600">{day}</span>
                    {status && (
                      <span className={`mt-2 block rounded px-1.5 py-1 text-center text-[10px] font-medium ${statusStyles[status]}`}>
                        {statusLabels[status]}
                      </span>
                    )}
                    {record?.checkInAt && (
                      <span className="mt-1 block text-center text-[10px] text-slate-500">
                        {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(record.checkInAt))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-slate-500">Dates without a marker have no recorded attendance; they are not automatically marked absent.</p>
          </>
        )}
      </section>
    </main>
  );
}

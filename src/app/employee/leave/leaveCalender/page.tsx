"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Download,
  Calendar as CalendarIcon,
  Loader2,
  AlertCircle,
  Info,
  Sparkles,
  Briefcase,
  CheckCircle2,
  Clock,
  PartyPopper,
  CalendarDays,
} from "lucide-react";

import { useMyLeaveRequests } from "@/hooks/useLeaveRequests";
import { useHolidays } from "@/hooks/useHolidays";
import { useMyLeaveBalances } from "@/hooks/useLeaveBalances";
import type { LeaveRequest } from "@/types/leaveRequest";
import type { Holiday } from "@/types/holiday";

const CalendarClient = dynamic(() => import("./CalendarClient"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center py-24 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
      <Loader2 className="h-9 w-9 animate-spin text-indigo-600" />
      <p className="mt-3 text-sm font-medium text-slate-600">
        Initializing Calendar View...
      </p>
    </div>
  ),
});

export default function LeaveCalendarPage() {
  const currentYear = new Date().getFullYear();

  const {
    data: leaveRequests = [],
    isLoading: requestsLoading,
    isError: requestsError,
    error: requestsErrorObj,
  } = useMyLeaveRequests();

  const {
    data: holidays = [],
    isLoading: holidaysLoading,
    isError: holidaysError,
    error: holidaysErrorObj,
  } = useHolidays(currentYear);

  const {
    data: balances = [],
    isLoading: balancesLoading,
  } = useMyLeaveBalances(currentYear);

  const isLoading = requestsLoading || holidaysLoading || balancesLoading;
  const isError = requestsError || holidaysError;

  // Map leave requests to FullCalendar events
  const leaveEvents = useMemo(() => {
    return leaveRequests.map((req: LeaveRequest) => {
      const statusColor = getStatusColor(req.status);
      const statusLabel = getStatusLabel(req.status);
      const leaveName = req.leaveType?.name || "Leave";

      return {
        id: `leave-${req.id}`,
        title: `${leaveName} (${statusLabel})`,
        start: req.fromDate,
        end: addDays(req.toDate, 1),
        backgroundColor: statusColor.bg,
        borderColor: statusColor.border,
        textColor: statusColor.text,
        extendedProps: {
          type: "leave" as const,
          status: req.status,
          leaveType: leaveName,
          leaveCode: req.leaveType?.code,
          totalDays: req.totalDays,
          reason: req.reason,
          fromSession: req.fromSession,
          toSession: req.toSession,
        },
      };
    });
  }, [leaveRequests]);

  // Map holidays to FullCalendar events
  const holidayEvents = useMemo(() => {
    return holidays.map((h: Holiday) => ({
      id: `holiday-${h.id}`,
      title: h.title,
      start: h.date,
      backgroundColor: h.isMandatory ? "#f3e8ff" : "#fef3c7",
      borderColor: h.isMandatory ? "#c084fc" : "#fbbf24",
      textColor: h.isMandatory ? "#7c3aed" : "#d97706",
      extendedProps: {
        type: "holiday" as const,
        category: h.category,
        isMandatory: h.isMandatory,
        description: h.description,
      },
    }));
  }, [holidays]);

  const allEvents = [...leaveEvents, ...holidayEvents];

  // Compute stats for current visible month
  const monthlyStats = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthLeaves = leaveRequests.filter((req: LeaveRequest) => {
      const from = new Date(req.fromDate);
      return (
        from.getFullYear() === year &&
        from.getMonth() === month &&
        req.status !== "CANCELLED" &&
        req.status !== "REJECTED"
      );
    });

    const monthHolidays = holidays.filter((h: Holiday) => {
      const d = new Date(h.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });

    let leaveDays = 0;
    monthLeaves.forEach((req: LeaveRequest) => {
      leaveDays += Number(req.totalDays);
    });

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let weekends = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const day = new Date(year, month, d).getDay();
      if (day === 0 || day === 6) weekends++;
    }
    const workingDays = Math.max(0, daysInMonth - weekends - monthHolidays.length);

    return {
      workingDays,
      leavesTaken: leaveDays,
      holidays: monthHolidays.length,
    };
  }, [leaveRequests, holidays]);

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 sm:p-6 lg:p-8 font-sans antialiased">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header Section */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                Workspace Portal
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Leave Calendar & Attendance
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage team availability, monitor balance limits, and track company holidays.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all active:scale-[0.98]"
            >
              <Download className="h-4 w-4 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <a
              href="/employee/leave/leaveApply"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 transition-all active:scale-[0.98]"
            >
              <CalendarIcon className="h-4 w-4" />
              <span>Apply Leave</span>
            </a>
          </div>
        </div>

        {/* Error Alert Box */}
        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4 shadow-xs backdrop-blur-xs">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-red-100 p-1.5 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-red-900">
                  Unable to load schedule data
                </h3>
                <p className="mt-0.5 text-xs text-red-700">
                  {requestsErrorObj?.message ||
                    holidaysErrorObj?.message ||
                    "Check your network connection and try again."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Content Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Calendar Box */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Legend Overview
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <LegendDotBadge color="bg-emerald-500" label="Approved" />
                <LegendDotBadge color="bg-yellow-500" label="Pending" />
                <LegendDotBadge color="bg-red-400" label="Rejected" />
                <LegendDotBadge color="bg-purple-500" label="Mandatory Holiday" />
                <LegendDotBadge color="bg-amber-400" label="Restricted Holiday" />
              </div>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-28 bg-slate-50/30 rounded-xl">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                  <p className="mt-3 text-sm font-medium text-slate-500">
                    Loading calendar schedule...
                  </p>
                </div>
              ) : (
                <CalendarClient events={allEvents} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Monthly Summary */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Monthly Snapshot
                </h3>
                <CalendarDays className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-4 space-y-2">
                <StatMetricRow
                  icon={Briefcase}
                  label="Working Days"
                  value={`${monthlyStats.workingDays} Days`}
                  accentColor="bg-slate-100 text-slate-600"
                />
                <StatMetricRow
                  icon={Clock}
                  label="Leaves Taken"
                  value={`${monthlyStats.leavesTaken} Days`}
                  accentColor="bg-indigo-50 text-indigo-600"
                />
                <StatMetricRow
                  icon={PartyPopper}
                  label="Holidays"
                  value={`${monthlyStats.holidays} Day${
                    monthlyStats.holidays !== 1 ? "s" : ""
                  }`}
                  accentColor="bg-purple-50 text-purple-600"
                />
              </div>
            </div>

            {/* Leave Balances */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Leave Balances
                  </h3>
                </div>
                <Info className="h-4 w-4 text-slate-400" />
              </div>

              <div className="mt-4 space-y-4">
                {balancesLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
                  </div>
                ) : balances.length === 0 ? (
                  <p className="py-6 text-center text-xs font-medium text-slate-400">
                    No active balances listed for this year.
                  </p>
                ) : (
                  balances.map((bal) => (
                    <QuotaBar
                      key={bal.id}
                      title={bal.leaveType?.name || "Leave"}
                      used={Number(bal.used)}
                      total={Number(bal.allocated)}
                      color={
                        bal.leaveType?.category === "SICK"
                          ? "bg-amber-500"
                          : bal.leaveType?.category === "EARNED"
                          ? "bg-emerald-500"
                          : "bg-indigo-600"
                      }
                    />
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Holidays */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Upcoming Holidays
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {currentYear}
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {holidaysLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                  </div>
                ) : holidays.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No scheduled holidays remaining.
                  </p>
                ) : (
                  holidays
                    .filter((h: Holiday) => new Date(h.date) >= new Date())
                    .slice(0, 5)
                    .map((h: Holiday) => (
                      <div
                        key={h.id}
                        className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-all hover:bg-slate-100/50"
                      >
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                            {h.title}
                          </p>
                          <p className="text-[11px] font-medium text-slate-400">
                            {formatDateShort(h.date)}
                          </p>
                        </div>
                        <span
                          className={`rounded-md px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${
                            h.isMandatory
                              ? "bg-purple-50 text-purple-700 ring-purple-600/20"
                              : "bg-amber-50 text-amber-700 ring-amber-600/20"
                          }`}
                        >
                          {h.isMandatory ? "Mandatory" : "Optional"}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Helpers */
function getStatusColor(status: string) {
  switch (status) {
    case "APPROVED":
      return { bg: "#dcfce7", border: "#22c55e", text: "#166534" };
    case "PENDING":
      return { bg: "#fef9c3", border: "#eab308", text: "#854d0e" };
    case "REJECTED":
      return { bg: "#fee2e2", border: "#ef4444", text: "#991b1b" };
    case "CANCELLED":
      return { bg: "#f3f4f6", border: "#9ca3af", text: "#6b7280" };
    default:
      return { bg: "#f3f4f6", border: "#9ca3af", text: "#6b7280" };
  }
}

function getStatusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function LegendDotBadge({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color} ring-2 ring-white shadow-xs`} />
      <span className="font-medium text-slate-600">{label}</span>
    </div>
  );
}

function StatMetricRow({
  icon: Icon,
  label,
  value,
  accentColor,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  accentColor: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50/60 p-2.5">
      <div className="flex items-center gap-2.5">
        <div className={`rounded-lg p-2 ${accentColor}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-xs font-semibold text-slate-500">{label}</span>
      </div>
      <span className="text-xs font-bold text-slate-800">{value}</span>
    </div>
  );
}

function QuotaBar({
  title,
  used,
  total,
  color,
}: {
  title: string;
  used: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const daysLeft = Math.max(0, total - used);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">{title}</span>
        <span className="font-medium text-slate-500">
          <strong className="font-semibold text-slate-800">{daysLeft}</strong> /{" "}
          {total} days left
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 p-0.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
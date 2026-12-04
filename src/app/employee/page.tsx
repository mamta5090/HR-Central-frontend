"use client";

import React from "react";
import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  CalendarCheck,
  CalendarOff,
  Clock3,
  BriefcaseBusiness,
  UserRound,
  ArrowRight,
  Megaphone,
  ChevronRight,
  Sparkles,
  Calendar as CalendarIcon,
} from "lucide-react";
import {
  useCheckIn,
  useCheckOut,
  useMyAttendance,
  useTodayAttendance,
} from "@/hooks/useAttendance";
import { useMyLeaveBalances } from "@/hooks/useLeaveBalances";
import { useMyLeaveRequests } from "@/hooks/useLeaveRequests";

interface Holiday {
  date: string;
  month: string;
  day: string;
  title: string;
}

export default function EmployeeDashboard() {
  const todayQuery = useTodayAttendance();
  const monthQuery = useMyAttendance();
  const leaveBalancesQuery = useMyLeaveBalances();
  const leaveRequestsQuery = useMyLeaveRequests();
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const [attendanceError, setAttendanceError] = useState("");
  const today = todayQuery.data;
  const attendance = today?.attendance;
  const monthSummary = monthQuery.data?.summary;
  const leaveBalances = leaveBalancesQuery.data ?? [];
  const leaveRequests = leaveRequestsQuery.data ?? [];
  const leaveRemaining = leaveBalances.reduce((sum, balance) => sum + Number(balance.remaining), 0);
  const pendingLeaveCount = leaveRequests.filter((request) => request.status === "PENDING").length;
  const approvedLeaveCount = leaveRequests.filter((request) => request.status === "APPROVED").length;
  const rejectedLeaveCount = leaveRequests.filter((request) => request.status === "REJECTED").length;
  const isCheckedIn = Boolean(attendance?.checkInAt && !attendance.checkOutAt);
  const isCompleted = Boolean(attendance?.checkOutAt);
  const attendanceStatus =
    today?.status === "NOT_MARKED"
      ? "Not checked in"
      : today?.status === "ON_LEAVE"
        ? "On Leave"
        : today?.status
          ? today.status.replace("_", " ")
          : todayQuery.isError
            ? "Unavailable"
            : "Loading";
  const formatAttendanceTime = (value: string | null | undefined) =>
    value
      ? new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date(value))
      : "--:--";
  const formatWorkingTime = (minutes = 0) =>
    `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

  const handleAttendanceAction = async (action: "check-in" | "check-out") => {
    setAttendanceError("");
    try {
      if (action === "check-in") {
        await checkInMutation.mutateAsync();
      } else {
        await checkOutMutation.mutateAsync();
      }
    } catch (error) {
      setAttendanceError(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : "Attendance action failed."
      );
    }
  };

  const upcomingHolidays: Holiday[] = [
    {
      date: "26",
      month: "JAN",
      day: "Mon",
      title: "Republic Day",
    },
    {
      date: "04",
      month: "MAR",
      day: "Wed",
      title: "Holi",
    },
    {
      date: "03",
      month: "APR",
      day: "Fri",
      title: "Good Friday",
    },
    {
      date: "15",
      month: "AUG",
      day: "Sat",
      title: "Independence Day",
    },
  ];

  return (
    <div className="space-y-6 bg-slate-50/50 pb-12 antialiased">
      {/* =====================================================
          WELCOME BANNER
      ===================================================== */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-r from-white via-slate-50/50 to-blue-50/30 p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Monday, 24 August 2026
              </span>
            </div>

            <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Good Morning, Mamta Singh 👋
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Welcome back! Here&apos;s an overview of your work metrics and today&apos;s schedule.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <UserRound className="h-4 w-4" />
            <span>View Profile</span>
          </button>
        </div>
      </section>

      {/* =====================================================
          STAT CARDS
      ===================================================== */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          icon={<CalendarCheck className="h-5 w-5" />}
          title="Attendance"
          value={monthSummary ? `${monthSummary.present + monthSummary.late} Days` : "—"}
          subtitle="Present or late this month"
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          badgeText={monthSummary ? `${monthSummary.halfDay} half day` : undefined}
          badgeColor="text-emerald-700 bg-emerald-100/60"
        />

        <DashboardCard
          icon={<CalendarOff className="h-5 w-5" />}
          title="Leave Balance"
          value={leaveBalancesQuery.isLoading ? "—" : `${leaveRemaining} Days`}
          subtitle="Available this year"
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          badgeText={`${pendingLeaveCount} pending`}
          badgeColor="text-amber-700 bg-amber-100/60"
        />

        <DashboardCard
          icon={<Clock3 className="h-5 w-5" />}
          title="Working Hours"
          value={today ? formatWorkingTime(today.workingMinutes) : "—"}
          subtitle="Logged today"
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <DashboardCard
          icon={<BriefcaseBusiness className="h-5 w-5" />}
          title="Tasks"
          value="8 Tasks"
          subtitle="Pending completion"
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
      </section>

      {/* =====================================================
          ATTENDANCE + PROFILE
      ===================================================== */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Attendance Widget */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-xs xl:col-span-2">
          <div>
            <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Today&apos;s Attendance
                </h2>
                <p className="text-xs text-slate-500">
                  Live attendance status and working time
                </p>
              </div>

              <Link
                href="/employee/attendance"
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-700"
              >
                View Logs
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
              <AttendanceBox
                title="Check In"
                value={formatAttendanceTime(attendance?.checkInAt)}
                status={attendance?.status === "LATE" ? "Late" : attendance?.checkInAt ? "Checked in" : "Not checked in"}
                statusBadgeClass={attendance?.checkInAt ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}
              />

              <AttendanceBox
                title="Check Out"
                value={formatAttendanceTime(attendance?.checkOutAt)}
                status={attendance?.checkOutAt ? "Checked out" : "Not checked out"}
                statusBadgeClass={attendance?.checkOutAt ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}
              />

              <AttendanceBox
                title="Working Time"
                value={today ? formatWorkingTime(today.workingMinutes) : "—"}
                status={isCompleted ? "Complete" : isCheckedIn ? "In Progress" : "Not started"}
                statusBadgeClass={isCheckedIn ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-slate-100 text-slate-600 border-slate-200"}
              />
            </div>
          </div>

          <div className="m-6 flex flex-col items-start gap-4 rounded-lg border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Today&apos;s Status
                </p>
                <p className="text-xs font-semibold text-slate-800">
                  {attendanceStatus}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                disabled={todayQuery.isLoading || checkInMutation.isPending || checkOutMutation.isPending || isCheckedIn || isCompleted}
                onClick={() => void handleAttendanceAction("check-in")}
                className="inline-flex items-center justify-center rounded-lg border border-blue-600 bg-white px-4 py-2 text-xs font-semibold text-blue-600 shadow-xs transition hover:bg-blue-50 active:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checkInMutation.isPending ? "Checking in..." : "Check In"}
              </button>
              <button
                type="button"
                disabled={!isCheckedIn || checkOutMutation.isPending}
                onClick={() => void handleAttendanceAction("check-out")}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checkOutMutation.isPending ? "Checking out..." : "Check Out"}
              </button>
              {attendanceError && <p role="alert" className="max-w-56 text-right text-xs text-red-600">{attendanceError}</p>}
            </div>
          </div>
        </div>

        {/* Profile Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <div>
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                My Profile
              </h2>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 ring-4 ring-blue-50">
                  MS
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Mamta Singh
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    Software Developer
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <ProfileRow label="Employee ID" value="EMP001" />
                <ProfileRow label="Department" value="Information Tech" />
                <ProfileRow label="Designation" value="Senior Developer" />
                <ProfileRow label="Joining Date" value="10 Jan 2025" />
              </div>
            </div>
          </div>

          <div className="p-6 pt-0">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:bg-slate-100"
            >
              <span>View Full Profile</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          LOWER SECTION (3 Columns)
      ===================================================== */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Leave Summary */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Leave Summary
                </h2>
                <p className="text-xs text-slate-500">Current leave quota</p>
              </div>

              <Link
                href="/employee/leave/leaveApply"
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-700"
              >
                Apply Leave
              </Link>
            </div>

            <div className="space-y-5 p-6">
              <p className="text-[11px] text-slate-500">
                {pendingLeaveCount} pending · {approvedLeaveCount} approved · {rejectedLeaveCount} rejected
              </p>
              {leaveBalancesQuery.isLoading ? (
                <p className="text-xs text-slate-400">Loading leave balances…</p>
              ) : leaveBalances.length ? (
                leaveBalances.map((balance) => (
                  <LeaveProgress
                    key={balance.id}
                    title={balance.leaveType?.name || "Leave"}
                    used={Number(balance.used)}
                    pending={Number(balance.pending)}
                    total={Number(balance.allocated)}
                    remaining={Number(balance.remaining)}
                  />
                ))
              ) : (
                <p className="text-xs text-slate-400">
                  No leave balances have been configured for this year.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Holidays */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Upcoming Holidays
                </h2>
                <p className="text-xs text-slate-500">Calendar 2026</p>
              </div>

              <button
                type="button"
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-700"
              >
                View All
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {upcomingHolidays.map((holiday) => (
                <div
                  key={`${holiday.month}-${holiday.date}`}
                  className="flex items-center gap-4 px-6 py-3.5 transition hover:bg-slate-50/60"
                >
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-center">
                    <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                      {holiday.month}
                    </span>
                    <span className="text-sm font-bold text-slate-800 leading-none">
                      {holiday.date}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {holiday.title}
                    </p>
                    <p className="text-[11px] font-medium text-slate-400">
                      {holiday.day}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Announcements */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Announcements
                </h2>
                <p className="text-xs text-slate-500">Company updates</p>
              </div>

              <Megaphone className="h-4 w-4 text-slate-400" />
            </div>

            <div className="space-y-4 p-6">
              <Announcement
                title="Independence Day Holiday"
                date="20 Aug 2026"
                description="Office will remain closed on Saturday, 15 August in observance of Independence Day."
              />

              <Announcement
                title="Monthly Town Hall"
                date="18 Aug 2026"
                description="Join us for the monthly company-wide sync up at 4:00 PM in the main conference room."
              />

              <Announcement
                title="Performance Review Cycle"
                date="12 Aug 2026"
                description="Q3 performance self-evaluations are now open. Please submit by end of month."
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

interface DashboardCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  iconBg: string;
  iconColor: string;
  badgeText?: string;
  badgeColor?: string;
}

function DashboardCard({
  icon,
  title,
  value,
  subtitle,
  iconBg,
  iconColor,
  badgeText,
  badgeColor,
}: DashboardCardProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-md">
      <div>
        <span className="text-xs font-medium text-slate-500">{title}</span>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </span>
          {badgeText && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeColor}`}
            >
              {badgeText}
            </span>
          )}
        </div>

        <p className="mt-1 text-[11px] text-slate-400">{subtitle}</p>
      </div>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
      >
        {icon}
      </div>
    </div>
  );
}

interface AttendanceBoxProps {
  title: string;
  value: string;
  status: string;
  statusBadgeClass: string;
}

function AttendanceBox({
  title,
  value,
  status,
  statusBadgeClass,
}: AttendanceBoxProps) {
  return (
    <div className="rounded-lg border border-slate-200/70 bg-white p-4 text-center shadow-xs">
      <p className="text-xs font-medium text-slate-500">{title}</p>

      <p className="mt-2 text-xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <div className="mt-2">
        <span
          className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClass}`}
        >
          {status}
        </span>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-800">{value}</span>
    </div>
  );
}

interface LeaveProgressProps {
  title: string;
  used: number;
  pending?: number;
  total: number;
  remaining?: number;
  barColor?: string;
}

function LeaveProgress({
  title,
  used,
  pending = 0,
  total,
  remaining,
  barColor = "bg-blue-600",
}: LeaveProgressProps) {
  const available = remaining ?? Math.max(0, total - used - pending);
  const percentage = total > 0
    ? Math.min(((used + pending) / total) * 100, 100)
    : 0;

  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="font-medium text-slate-700">{title}</span>
        <span className="font-semibold text-slate-500">
          {available} of {total} days left
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="mt-1 text-[10px] text-slate-400">
        Used {used} · Pending {pending}
      </p>
    </div>
  );
}

interface AnnouncementProps {
  title: string;
  date: string;
  description: string;
}

function Announcement({ title, date, description }: AnnouncementProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 transition hover:bg-slate-50">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/60 text-blue-600">
        <Megaphone className="h-3.5 w-3.5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate text-xs font-semibold text-slate-800">
            {title}
          </h4>
          <span className="shrink-0 text-[10px] text-slate-400">{date}</span>
        </div>

        <p className="mt-1 text-[11px] leading-relaxed text-slate-500 line-clamp-2">
          {description}
        </p>
      </div>
    </div>
  );
}
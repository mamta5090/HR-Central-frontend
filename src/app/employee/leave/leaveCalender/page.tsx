"use client";

import React, { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Download,
  Calendar as CalendarIcon,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  HelpCircle,
  Info,
} from "lucide-react";

type DayStatus = "present" | "leave" | "half-day" | "holiday" | "weekend";

interface CalendarDay {
  date: number;
  status: DayStatus;
  label?: string;
  isCurrentMonth: boolean;
}

export default function LeaveCalendarPage() {
  const [currentMonth, setCurrentMonth] = useState("August");
  const [currentYear, setCurrentYear] = useState("2026");

  // Sample static data for August 2026 (Starts on Saturday)
  const calendarDays: CalendarDay[] = [
    // Previous Month Days (July)
    { date: 26, status: "present", isCurrentMonth: false },
    { date: 27, status: "present", isCurrentMonth: false },
    { date: 28, status: "present", isCurrentMonth: false },
    { date: 29, status: "present", isCurrentMonth: false },
    { date: 30, status: "present", isCurrentMonth: false },
    { date: 31, status: "present", isCurrentMonth: false },
    
    // August Days
    { date: 1, status: "weekend", isCurrentMonth: true },
    { date: 2, status: "weekend", isCurrentMonth: true },
    { date: 3, status: "present", isCurrentMonth: true },
    { date: 4, status: "present", isCurrentMonth: true },
    { date: 5, status: "present", isCurrentMonth: true },
    { date: 6, status: "leave", label: "Casual Leave", isCurrentMonth: true },
    { date: 7, status: "present", isCurrentMonth: true },
    { date: 8, status: "weekend", isCurrentMonth: true },
    { date: 9, status: "weekend", isCurrentMonth: true },
    { date: 10, status: "present", isCurrentMonth: true },
    { date: 11, status: "half-day", label: "Sick (Half)", isCurrentMonth: true },
    { date: 12, status: "present", isCurrentMonth: true },
    { date: 13, status: "present", isCurrentMonth: true },
    { date: 14, status: "present", isCurrentMonth: true },
    { date: 15, status: "holiday", label: "Independence Day", isCurrentMonth: true },
    { date: 16, status: "weekend", isCurrentMonth: true },
    { date: 17, status: "present", isCurrentMonth: true },
    { date: 18, status: "present", isCurrentMonth: true },
    { date: 19, status: "present", isCurrentMonth: true },
    { date: 20, status: "leave", label: "Earned Leave", isCurrentMonth: true },
    { date: 21, status: "leave", label: "Earned Leave", isCurrentMonth: true },
    { date: 22, status: "weekend", isCurrentMonth: true },
    { date: 23, status: "weekend", isCurrentMonth: true },
    { date: 24, status: "present", isCurrentMonth: true },
    { date: 25, status: "present", isCurrentMonth: true },
    { date: 26, status: "present", isCurrentMonth: true },
    { date: 27, status: "present", isCurrentMonth: true },
    { date: 28, status: "present", isCurrentMonth: true },
    { date: 29, status: "weekend", isCurrentMonth: true },
    { date: 30, status: "weekend", isCurrentMonth: true },
    { date: 31, status: "present", isCurrentMonth: true },
  ];

  return (
    <div className="space-y-6 bg-slate-50/50 pb-12 antialiased">
      {/* Header & Page Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Leave Calendar & Attendance
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            View your monthly attendance breakdown, holiday schedule, and leave history.
          </p>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:bg-slate-100"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 active:bg-blue-800"
          >
            <CalendarIcon className="h-4 w-4" />
            <span>Apply Leave</span>
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Calendar Main Body (3 Cols) */}
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs lg:col-span-3">
          {/* Month Navigation & Controls */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-slate-900">
                {currentMonth} {currentYear}
              </h2>
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800 hover:shadow-xs"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800 hover:shadow-xs"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Filter Legends */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <LegendBadge color="bg-emerald-500" label="Present" />
              <LegendBadge color="bg-blue-500" label="Leave" />
              <LegendBadge color="bg-amber-500" label="Half Day" />
              <LegendBadge color="bg-purple-500" label="Holiday" />
              <LegendBadge color="bg-slate-300" label="Weekend" />
            </div>
          </div>

          {/* Calendar Grid Container */}
          <div className="p-4">
            {/* Days of Week Header */}
            <div className="grid grid-cols-7 border-b border-slate-100 pb-2 text-center text-xs font-semibold text-slate-500">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span className="text-slate-400">Sat</span>
              <span className="text-slate-400">Sun</span>
            </div>

            {/* Calendar Cells */}
            <div className="mt-2 grid grid-cols-7 gap-2">
              {calendarDays.map((item, idx) => (
                <CalendarCell key={idx} day={item} />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Summary (1 Col) */}
        <div className="space-y-6">
          {/* Monthly Stats */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              August Overview
            </h3>

            <div className="mt-4 space-y-3">
              <StatRow
                label="Working Days"
                value="21 Days"
                color="text-slate-800"
              />
              <StatRow
                label="Days Present"
                value="17 Days"
                color="text-emerald-600"
              />
              <StatRow
                label="Leaves Taken"
                value="3 Days"
                color="text-blue-600"
              />
              <StatRow
                label="Holidays"
                value="1 Day"
                color="text-purple-600"
              />
            </div>
          </div>

          {/* Quick Balance Breakdown */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Leave Quota Status
              </h3>
              <Info className="h-4 w-4 text-slate-400" />
            </div>

            <div className="mt-4 space-y-4">
              <QuotaBar
                title="Casual Leave"
                used={3}
                total={6}
                color="bg-blue-500"
              />
              <QuotaBar
                title="Sick Leave"
                used={1}
                total={6}
                color="bg-amber-500"
              />
              <QuotaBar
                title="Earned Leave"
                used={2}
                total={10}
                color="bg-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CHILD COMPONENTS
========================================================= */

function LegendBadge({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-slate-600">{label}</span>
    </div>
  );
}

function CalendarCell({ day }: { day: CalendarDay }) {
  const getStatusStyles = (status: DayStatus, isCurrent: boolean) => {
    if (!isCurrent) {
      return "bg-slate-50/50 text-slate-300 border-transparent";
    }

    switch (status) {
      case "present":
        return "bg-white border-slate-200 text-slate-800 hover:border-emerald-500/50";
      case "leave":
        return "bg-blue-50/60 border-blue-200 text-blue-900";
      case "half-day":
        return "bg-amber-50/60 border-amber-200 text-amber-900";
      case "holiday":
        return "bg-purple-50/60 border-purple-200 text-purple-900";
      case "weekend":
        return "bg-slate-50 border-slate-100 text-slate-400";
    }
  };

  const getPillStyles = (status: DayStatus) => {
    switch (status) {
      case "present":
        return "bg-emerald-100 text-emerald-700";
      case "leave":
        return "bg-blue-100 text-blue-700";
      case "half-day":
        return "bg-amber-100 text-amber-700";
      case "holiday":
        return "bg-purple-100 text-purple-700";
      default:
        return "hidden";
    }
  };

  return (
    <div
      className={`group relative flex min-h-[85px] flex-col justify-between rounded-lg border p-2 transition-all duration-150 ${getStatusStyles(
        day.status,
        day.isCurrentMonth
      )}`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`text-xs font-bold ${
            day.isCurrentMonth ? "text-slate-800" : "text-slate-300"
          }`}
        >
          {day.date}
        </span>
        {day.status === "present" && day.isCurrentMonth && (
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        )}
      </div>

      {day.label && day.isCurrentMonth && (
        <div className="mt-1">
          <span
            className={`block truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-normal ${getPillStyles(
              day.status
            )}`}
          >
            {day.label}
          </span>
        </div>
      )}
    </div>
  );
}

function StatRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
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
  const percentage = (used / total) * 100;

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-slate-700">{title}</span>
        <span className="font-semibold text-slate-500">
          {total - used} days left
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
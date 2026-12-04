"use client";

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Search,
  Download,
  CheckCircle2,
  Sparkles,
  LayoutGrid,
  List,
  Loader2,
} from "lucide-react";
import { useCalendarData } from "@/hooks/useCalendarData";
import type { Holiday } from "@/types/holiday";

function formatHolidayDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMonthShort(dateStr: string): string {
  return new Date(dateStr)
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
}

function getDayNum(dateStr: string): string {
  return new Date(dateStr).getDate().toString();
}

/* =========================================================
   EMPLOYEE HOLIDAY CALENDAR PAGE
========================================================= */

export default function HolidayCalendarPage() {
  const currentYear = new Date().getFullYear();
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: calendarData, isLoading, error } = useCalendarData(currentYear);

  const holidays = calendarData?.holidays || [];

  // Filter Logic
  const filteredHolidays = holidays.filter((holiday) => {
    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Mandatory" && holiday.isMandatory) ||
      (activeTab === "Restricted" && !holiday.isMandatory) ||
      holiday.category === activeTab.toUpperCase();

    const matchesSearch =
      holiday.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      holiday.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (holiday.description || "").toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  // Summary calculations
  const totalHolidays = holidays.length;
  const mandatoryOffs = holidays.filter((h) => h.isMandatory).length;
  const restrictedLeaves = holidays.filter((h) => !h.isMandatory).length;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-500" />
          <p className="mt-3 text-sm text-gray-500">
            Loading holiday calendar...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <CalendarIcon className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-3 text-sm font-semibold text-gray-800">
            Failed to load holiday calendar
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Please try again later or contact your administrator.
          </p>
        </div>
      </div>
    );
  }

  // No holidays uploaded yet
  if (holidays.length === 0) {
    return (
      <div className="space-y-6 bg-slate-50/50 pb-12 antialiased">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Holiday Calendar {currentYear}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Official company holiday schedule, gazetted holidays, and optional
              restricted days.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <CalendarIcon className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-800">
            No holiday calendar available
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            No holiday calendar has been uploaded for {currentYear} yet. Please
            check back later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-slate-50/50 pb-12 antialiased">
      {/* =====================================================
          HEADER & METRICS SUMMARY
      ===================================================== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Holiday Calendar {currentYear}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Official company holiday schedule, gazetted holidays, and optional
            restricted days.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:bg-slate-100"
        >
          <Download className="h-4 w-4 text-slate-500" />
          <span>Subscribe / Export Calendar</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          title="Total Holidays"
          value={`${totalHolidays} Days`}
          subtitle={`Calendar Year ${currentYear}`}
          icon={<CalendarIcon className="h-5 w-5 text-blue-600" />}
          bg="bg-blue-50"
        />
        <MetricCard
          title="Mandatory Offs"
          value={`${mandatoryOffs} Days`}
          subtitle="Fixed company holidays"
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          bg="bg-emerald-50"
        />
        <MetricCard
          title="Restricted Leaves"
          value={`${restrictedLeaves} Days`}
          subtitle="Optional leave quota"
          icon={<Sparkles className="h-5 w-5 text-purple-600" />}
          bg="bg-purple-50"
        />
      </div>

      {/* =====================================================
          FILTER BAR & VIEW TOGGLE
      ===================================================== */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1">
          {["All", "Mandatory", "Restricted", "National", "Festival"].map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        {/* Search & View Switcher */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search holiday..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-1.5 transition ${
                viewMode === "grid"
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-md p-1.5 transition ${
                viewMode === "list"
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          MAIN CONTENT AREA (GRID VS LIST)
      ===================================================== */}
      {filteredHolidays.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <CalendarIcon className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-800">
            No holidays found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your search or tab filter settings.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredHolidays.map((holiday) => (
            <HolidayCard key={holiday.id} holiday={holiday} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <div className="divide-y divide-slate-100">
            {filteredHolidays.map((holiday) => (
              <HolidayListItem key={holiday.id} holiday={holiday} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  bg,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div>
        <span className="text-xs font-medium text-slate-500">{title}</span>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">{subtitle}</p>
      </div>
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}
      >
        {icon}
      </div>
    </div>
  );
}

/* =========================================================
   HOLIDAY CARD (Grid View)
========================================================= */

function HolidayCard({ holiday }: { holiday: Holiday }) {
  const isPassed = new Date(holiday.date) < new Date();

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-xl border bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-md ${
        isPassed ? "opacity-75 border-slate-200/60" : "border-slate-200/80"
      }`}
    >
      <div>
        {/* Card Header Date Badge & Status Tag */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-center shadow-2xs">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {getMonthShort(holiday.date)}
            </span>
            <span className="text-base font-bold leading-none text-slate-900">
              {getDayNum(holiday.date)}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                holiday.isMandatory
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                  : "bg-purple-50 text-purple-700 border border-purple-200/60"
              }`}
            >
              {holiday.isMandatory ? "Mandatory" : "Restricted"}
            </span>

            {isPassed && (
              <span className="text-[10px] font-medium text-slate-400">
                Completed
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div className="mt-4">
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition">
            {holiday.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {formatHolidayDate(holiday.date)}
          </p>
          {holiday.description && (
            <p className="mt-2 text-xs leading-relaxed text-slate-500 line-clamp-2">
              {holiday.description}
            </p>
          )}
        </div>
      </div>

      {/* Footer Category Badge */}
      <div className="mt-5 border-t border-slate-100 pt-3 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-400">
          Category
        </span>
        <span className="text-xs font-semibold text-slate-700">
          {holiday.category.charAt(0) + holiday.category.slice(1).toLowerCase()}
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   HOLIDAY LIST ITEM
========================================================= */

function HolidayListItem({ holiday }: { holiday: Holiday }) {
  const isPassed = new Date(holiday.date) < new Date();

  return (
    <div
      className={`flex flex-col gap-4 p-4 transition sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 ${
        isPassed ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Date Box */}
        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-center">
          <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
            {getMonthShort(holiday.date)}
          </span>
          <span className="text-sm font-bold leading-none text-slate-800">
            {getDayNum(holiday.date)}
          </span>
        </div>

        {/* Title & Details */}
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold text-slate-900">
              {holiday.title}
            </h4>
            <span
              className={`rounded-full px-2 py-0.2 text-[9px] font-semibold ${
                holiday.isMandatory
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-purple-50 text-purple-700"
              }`}
            >
              {holiday.isMandatory ? "Mandatory" : "Restricted"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            {formatHolidayDate(holiday.date)} •{" "}
            {holiday.category.charAt(0) +
              holiday.category.slice(1).toLowerCase()}
          </p>
        </div>
      </div>

      {/* Status & Action */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        {holiday.description && (
          <p className="hidden text-xs text-slate-500 max-w-xs truncate md:block">
            {holiday.description}
          </p>
        )}

        <span
          className={`text-xs font-semibold ${
            isPassed ? "text-slate-400" : "text-blue-600"
          }`}
        >
          {isPassed ? "Passed" : "Upcoming"}
        </span>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Clock,
  Sparkles,
  LayoutGrid,
  List,
  ChevronRight,
  Info,
  Building2,
} from "lucide-react";

type HolidayCategory = "National" | "Festival" | "Restricted" | "Company";

interface HolidayItem {
  id: string;
  title: string;
  date: string;
  day: string;
  month: string;
  numericDate: string;
  category: HolidayCategory;
  isMandatory: boolean;
  description: string;
  status: "Upcoming" | "Passed" | "Today";
}

export default function HolidayCalendarPage() {
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const holidays: HolidayItem[] = [
    {
      id: "1",
      title: "Republic Day",
      date: "26 Jan 2026",
      month: "JAN",
      numericDate: "26",
      day: "Monday",
      category: "National",
      isMandatory: true,
      description: "Honors the date on which the Constitution of India came into effect.",
      status: "Passed",
    },
    {
      id: "2",
      title: "Holi",
      date: "04 Mar 2026",
      month: "MAR",
      numericDate: "04",
      day: "Wednesday",
      category: "Festival",
      isMandatory: true,
      description: "Festival of Colors celebrating the arrival of spring.",
      status: "Passed",
    },
    {
      id: "3",
      title: "Good Friday",
      date: "03 Apr 2026",
      month: "APR",
      numericDate: "03",
      day: "Friday",
      category: "Festival",
      isMandatory: true,
      description: "Christian holiday commemorating the crucifixion of Jesus.",
      status: "Passed",
    },
    {
      id: "4",
      title: "Independence Day",
      date: "15 Aug 2026",
      month: "AUG",
      numericDate: "15",
      day: "Saturday",
      category: "National",
      isMandatory: true,
      description: "National holiday commemorating nation's independence.",
      status: "Passed",
    },
    {
      id: "5",
      title: "Gandhi Jayanti",
      date: "02 Oct 2026",
      month: "OCT",
      numericDate: "02",
      day: "Friday",
      category: "National",
      isMandatory: true,
      description: "Birth anniversary of Mahatma Gandhi.",
      status: "Upcoming",
    },
    {
      id: "6",
      title: "Dussehra",
      date: "20 Oct 2026",
      month: "OCT",
      numericDate: "20",
      day: "Tuesday",
      category: "Festival",
      isMandatory: true,
      description: "Major Hindu festival celebrating victory of good over evil.",
      status: "Upcoming",
    },
    {
      id: "7",
      title: "Diwali",
      date: "08 Nov 2026",
      month: "NOV",
      numericDate: "08",
      day: "Sunday",
      category: "Festival",
      isMandatory: true,
      description: "Festival of Lights celebrated across the nation.",
      status: "Upcoming",
    },
    {
      id: "8",
      title: "Guru Nanak Jayanti",
      date: "24 Nov 2026",
      month: "NOV",
      numericDate: "24",
      day: "Tuesday",
      category: "Restricted",
      isMandatory: false,
      description: "Optional restricted holiday for Guru Nanak Gurpurab.",
      status: "Upcoming",
    },
    {
      id: "9",
      title: "Christmas Day",
      date: "25 Dec 2026",
      month: "DEC",
      numericDate: "25",
      day: "Friday",
      category: "Festival",
      isMandatory: true,
      description: "Annual festival commemorating the birth of Jesus Christ.",
      status: "Upcoming",
    },
  ];

  // Filter Logic
  const filteredHolidays = holidays.filter((holiday) => {
    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Mandatory" && holiday.isMandatory) ||
      (activeTab === "Restricted" && !holiday.isMandatory) ||
      holiday.category === activeTab;

    const matchesSearch = holiday.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  
  return (
    <div className="space-y-6 bg-slate-50/50 pb-12 antialiased">
      {/* =====================================================
          HEADER & METRICS SUMMARY
      ===================================================== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Holiday Calendar 2026
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Official company holiday schedule, gazetted holidays, and optional restricted days.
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
          value={`${holidays.length} Days`}
          subtitle="Calendar Year 2026"
          icon={<CalendarIcon className="h-5 w-5 text-blue-600" />}
          bg="bg-blue-50"
        />
        <MetricCard
          title="Mandatory Offs"
          value={`${holidays.filter((h) => h.isMandatory).length} Days`}
          subtitle="Fixed company holidays"
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          bg="bg-emerald-50"
        />
        <MetricCard
          title="Restricted Leaves"
          value={`${holidays.filter((h) => !h.isMandatory).length} Days`}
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
        /* GRID VIEW */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredHolidays.map((holiday) => (
            <HolidayCard key={holiday.id} holiday={holiday} />
          ))}
        </div>
      ) : (
        /* LIST VIEW */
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
   CHILD COMPONENTS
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
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}>
        {icon}
      </div>
    </div>
  );
}

function HolidayCard({ holiday }: { holiday: HolidayItem }) {
  const isPassed = holiday.status === "Passed";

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
              {holiday.month}
            </span>
            <span className="text-base font-bold leading-none text-slate-900">
              {holiday.numericDate}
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
            {holiday.day} • {holiday.date}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 line-clamp-2">
            {holiday.description}
          </p>
        </div>
      </div>

      {/* Footer Category Badge */}
      <div className="mt-5 border-t border-slate-100 pt-3 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-400">
          Category
        </span>
        <span className="text-xs font-semibold text-slate-700">
          {holiday.category}
        </span>
      </div>
    </div>
  );
}

function HolidayListItem({ holiday }: { holiday: HolidayItem }) {
  const isPassed = holiday.status === "Passed";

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
            {holiday.month}
          </span>
          <span className="text-sm font-bold leading-none text-slate-800">
            {holiday.numericDate}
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
            {holiday.day}, {holiday.date} • {holiday.category}
          </p>
        </div>
      </div>

      {/* Status & Action */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <p className="hidden text-xs text-slate-500 max-w-xs truncate md:block">
          {holiday.description}
        </p>

        <span
          className={`text-xs font-semibold ${
            isPassed ? "text-slate-400" : "text-blue-600"
          }`}
        >
          {holiday.status}
        </span>
      </div>
    </div>
  );
}
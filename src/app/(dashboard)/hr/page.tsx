"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  Loader2,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { useDashboardSummary } from "@/hooks/useDashboard";

const formatMoney = (value: number, currencyCode: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(value);

export default function HRDashboardPage() {
  const dashboardQuery = useDashboardSummary();
  const dashboard = dashboardQuery.data;
  const loading = dashboardQuery.isLoading;
  const currency = dashboard?.payroll.currencyCode ?? "INR";

  const modules = [
    {
      title: "Employee management",
      description: loading
        ? "Loading workforce…"
        : `${dashboard?.employees.total ?? 0} employees · ${dashboard?.employees.active ?? 0} active`,
      href: "/employees",
      detail: "Open employee directory",
    },
    {
      title: "Attendance",
      description: loading
        ? "Loading attendance…"
        : `${dashboard?.attendance.present ?? 0} present · ${dashboard?.attendance.late ?? 0} late today`,
      href: "/admin/attendance",
      detail: "Today's attendance",
    },
    {
      title: "Leave",
      description: loading
        ? "Loading leave…"
        : `${dashboard?.leave.pending ?? 0} pending · ${dashboard?.leave.approved ?? 0} approved`,
      href: "/admin/leave-requests",
      detail: "Approve or reject leave",
    },
    {
      title: "Payroll",
      description: loading
        ? "Loading payroll…"
        : `${formatMoney(dashboard?.payroll.net ?? 0, currency)} payroll this month`,
      href: "/admin/payroll",
      detail: "Payroll overview",
    },
    {
      title: "Recruitment",
      description: loading
        ? "Loading recruitment…"
        : `${dashboard?.recruitment.totalOpenings ?? 0} openings · ${dashboard?.recruitment.totalApplications ?? 0} applications`,
      href: "/admin/recruitment",
      detail: "Recruitment overview",
    },
    {
      title: "Onboarding",
      description: loading
        ? "Loading onboarding…"
        : `${dashboard?.onboarding.inProgress ?? 0} in progress · ${dashboard?.onboarding.pendingTasks ?? 0} pending tasks`,
      href: "/admin/onboarding",
      detail: "Onboarding overview",
    },
  ];

  const stats = [
    {
      label: "Total employees",
      value: dashboard?.employees.total ?? 0,
      detail: `${dashboard?.employees.newThisMonth ?? 0} joined this month`,
      icon: <Users size={18} />,
    },
    {
      label: "Pending leave",
      value: dashboard?.leave.pending ?? 0,
      detail: `${dashboard?.leave.total ?? 0} requests overall`,
      icon: <CalendarCheck size={18} />,
    },
    {
      label: "Present today",
      value: dashboard?.attendance.present ?? 0,
      detail: `${dashboard?.attendance.absent ?? 0} absent · ${dashboard?.attendance.onLeave ?? 0} on leave`,
      icon: <CalendarDays size={18} />,
    },
    {
      label: "Payroll (net)",
      value: loading ? "—" : formatMoney(dashboard?.payroll.net ?? 0, currency),
      detail: `${dashboard?.payroll.paidEmployees ?? 0}/${dashboard?.payroll.employees ?? 0} paid`,
      icon: <CircleDollarSign size={18} />,
    },
  ];

  const teamTools = [
    { title: "View team members", href: "/employees", icon: <Users size={18} /> },
    { title: "Team attendance", href: "/admin/attendance", icon: <CalendarDays size={18} /> },
    { title: "Approve/reject leave", href: "/admin/leave-requests", icon: <CalendarCheck size={18} /> },
    { title: "Onboarding", href: "/admin/onboarding", icon: <UserPlus size={18} /> },
    { title: "Recruitment", href: "/admin/recruitment", icon: <ChartNoAxesCombined size={18} /> },
  ];

  return (
    <div className="space-y-6 p-5 sm:p-7 lg:p-8">
      {dashboardQuery.isError && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>Could not load dashboard data.</span>
          <button
            type="button"
            onClick={() => void dashboardQuery.refetch()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section>
        <h1 className="text-xl font-semibold">HR workspace</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your people operations from one place.
        </p>
      </section>

      <section aria-label="HR overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-4"
          >
            <div>
              <p className="text-xs font-medium text-gray-500">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {loading ? <Loader2 size={18} className="animate-spin text-gray-400" /> : stat.value}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">{stat.detail}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              {stat.icon}
            </span>
          </div>
        ))}
      </section>

      <section aria-label="HR modules" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => (
          <Link
            key={module.title}
            href={module.href}
            className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm"
          >
            <h2 className="font-semibold">{module.title}</h2>
            <p className="mt-2 text-sm text-gray-500">{module.description}</p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
              {module.detail}
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-semibold">Team tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {teamTools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 text-sm font-medium transition hover:bg-gray-50"
            >
              <span className="text-blue-600">{tool.icon}</span>
              {tool.title}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Target size={16} className="text-blue-600" />
            <h2 className="font-semibold">Onboarding</h2>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {loading
              ? "Loading onboarding…"
              : `${dashboard?.onboarding.inProgress ?? 0} employees onboarding, ${dashboard?.onboarding.completed ?? 0} completed.`}
          </p>
          <Link
            href="/admin/onboarding"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600"
          >
            Manage onboarding
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <UserPlus size={16} className="text-blue-600" />
            <h2 className="font-semibold">Recruitment</h2>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {loading
              ? "Loading recruitment…"
              : `${dashboard?.recruitment.totalOpenings ?? 0} open positions, ${dashboard?.recruitment.hired ?? 0} hired.`}
          </p>
          <Link
            href="/admin/recruitment"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600"
          >
            View recruitment
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-blue-600" />
            <h2 className="font-semibold">Upcoming holidays</h2>
          </div>
          {loading ? (
            <p className="mt-2 text-sm text-gray-500">Loading holidays…</p>
          ) : dashboard?.upcomingHolidays.length ? (
            <ul className="mt-2 space-y-1 text-sm text-gray-500">
              {dashboard.upcomingHolidays.slice(0, 3).map((holiday) => (
                <li key={holiday.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{holiday.title}</span>
                  <span className="shrink-0 text-xs text-gray-400">
                    {new Date(holiday.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      timeZone: "Asia/Kolkata",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No upcoming holidays scheduled.</p>
          )}
        </div>
      </section>
    </div>
  );
}

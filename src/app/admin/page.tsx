"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  CalendarDays,
  WalletCards,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  CalendarCheck,
  CircleDollarSign,
  Check,
  X,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { useAllLeaveRequests, useApproveLeaveRequest, useRejectLeaveRequest } from "@/hooks/useLeaveRequests";
import { useDashboardSummary } from "@/hooks/useDashboard";
import { LeaveRequestStatus } from "@/types/leaveRequest";

/* =========================================================
   TYPES
========================================================= */

type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

type LeaveDisplay = {
  id: string;
  name: string;
  initials: string;
  type: string;
  date: string;
  status: LeaveStatus;
};

/* =========================================================
   DATA
========================================================= */

const mapStatus = (s: LeaveRequestStatus): LeaveStatus => {
  switch (s) {
    case "APPROVED": return "Approved";
    case "REJECTED": return "Rejected";
    case "CANCELLED": return "Rejected";
    default: return "Pending";
  }
};

const formatDateRange = (from: string, to: string) => {
  const d1 = new Date(from);
  const d2 = new Date(to);
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  if (d1.getTime() === d2.getTime()) {
    return d1.toLocaleDateString("en-US", opts);
  }
  return `${d1.toLocaleDateString("en-US", opts)} - ${d2.toLocaleDateString("en-US", opts)}`;
};

const formatMoney = (value: number, currencyCode: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(value);

const formatMonthLabel = (year: number, month: number) =>
  new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

/* =========================================================
   DASHBOARD PAGE
========================================================= */

export default function DashboardPage() {
  const [activeStatus, setActiveStatus] = useState<"onLeave" | "inactive" | "onboarding">("onLeave");
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const dashboardQuery = useDashboardSummary(selectedMonth);
  const dashboard = dashboardQuery.data;
  const dashboardLoading = dashboardQuery.isLoading;
  const { data: allRequests, isLoading } = useAllLeaveRequests();
  const approveMutation = useApproveLeaveRequest();
  const rejectMutation = useRejectLeaveRequest();
  const [rejectModal, setRejectModal] = useState<{ id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const leaveRequests: LeaveDisplay[] = (allRequests || []).map((r) => ({
    id: r.id,
    name: r.employee?.name || "Unknown",
    initials: (r.employee?.name || "UN")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase(),
    type: r.leaveType?.name || "Leave",
    date: formatDateRange(r.fromDate, r.toDate),
    status: mapStatus(r.status),
  }));

  const statusTabs = [
    { key: "onLeave" as const, label: "On Leave" },
    { key: "inactive" as const, label: "Inactive" },
    { key: "onboarding" as const, label: "On Boarding" },
  ];
  const statusEmployees = dashboard?.employeeStatus[activeStatus] ?? [];
  const payroll = dashboard?.payroll;
  const currency = payroll?.currencyCode ?? "INR";
  const payrollTotal = payroll?.net ?? 0;
  const paidAmount = payroll?.paidSalary ?? 0;
  const unpaidAmount = payroll?.pendingSalary ?? 0;
  const paidPercent = payrollTotal > 0 ? Math.round((paidAmount / payrollTotal) * 100) : 0;
  const payrollCompletion =
    payroll && payroll.employees > 0
      ? Math.round((payroll.paidEmployees / payroll.employees) * 100)
      : 0;
  const monthOptions = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - index);
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      label: formatMonthLabel(date.getFullYear(), date.getMonth() + 1),
    };
  });
  const selectedMonthValue = `${selectedMonth.year}-${String(selectedMonth.month).padStart(2, "0")}`;

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      {dashboardQuery.isError && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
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

      {/* TOP CARDS */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatsCard
          icon={<Users size={17} />}
          title="Total Employees"
          value={dashboardLoading ? "—" : String(dashboard?.employees.total ?? 0)}
          badge={`+${dashboard?.employees.newThisMonth ?? 0} this month`}
          badgeType="success"
          footer={`Active: ${dashboard?.employees.active ?? 0}`}
          footerRight={`Inactive: ${dashboard?.employees.inactive ?? 0}`}
        />

        <StatsCard
          icon={<CalendarCheck size={17} />}
          title="Leave Requests"
          value={dashboardLoading ? "—" : String(dashboard?.leave.pending ?? 0)}
          badge="pending requests"
          badgeType="danger"
          footer={`${dashboard?.leave.total ?? 0} Total Requests`}
          action
        />

        <StatsCard
          icon={<CircleDollarSign size={17} />}
          title="Payroll Completion"
          value={dashboardLoading ? "—" : String(payroll?.paidEmployees ?? 0)}
          suffix={`/${payroll?.employees ?? 0}`}
          badge={`${payrollCompletion}% completed`}
          badgeType="warning"
          footer={`${payroll?.pendingEmployees ?? 0} Payment Remaining`}
          action
        />
      </div>

      {/* LOWER CONTENT */}

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
        {/* LEAVE MANAGEMENT */}

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
            <h3 className="text-base font-semibold">
              Leave Management
            </h3>

            <Link
              href="/admin/leave-requests"
              className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-[#2563eb]"
            >
              See All
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* TABLE HEADER */}

          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_70px] gap-3 bg-gray-50 px-4 py-3 text-[10px] font-medium text-gray-500 sm:grid sm:px-5">
            <span>Employee Name</span>
            <span>Leave Type</span>
            <span>Date</span>
            <span>Status</span>
            <span>Action</span>
          </div>

          {/* TABLE */}

          <div>
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                <span className="ml-2 text-xs text-gray-500">Loading leave requests…</span>
              </div>
            ) : leaveRequests.length === 0 ? (
              <div className="py-10 text-center text-xs text-gray-400">
                No leave requests found.
              </div>
            ) : (
            leaveRequests.map((request, index) => (
              <div
                key={request.id}
                className={`
                  grid
                  grid-cols-1
                  gap-2
                  border-b border-gray-100
                  px-4 py-3
                  last:border-b-0
                  sm:grid-cols-[2fr_1fr_1fr_1fr_70px]
                  sm:items-center
                  sm:gap-3
                  sm:px-5
                `}
              >
                {/* NAME */}

                <div className="flex items-center gap-2.5">
                  <Avatar
                    initials={request.initials}
                    index={index}
                  />

                  <div>
                    <p className="text-xs font-medium">
                      {request.name}
                    </p>

                    <p className="mt-0.5 text-[9px] text-gray-400 sm:hidden">
                      {request.type} · {request.date}
                    </p>
                  </div>
                </div>

                {/* TYPE */}

                <div className="hidden text-xs text-gray-500 sm:block">
                  {request.type}
                </div>

                {/* DATE */}

                <div className="hidden text-xs text-gray-500 sm:block">
                  {request.date}
                </div>

                {/* STATUS */}

                <div>
                  <StatusBadge status={request.status} />
                </div>

                {/* ACTION */}

                <div className="flex items-center gap-2 sm:justify-start">
                  {request.status === "Pending" ? (
                    <>
                      <button
                        onClick={() => setRejectModal({ id: request.id, name: request.name })}
                        disabled={rejectMutation.isPending}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-red-200 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        title="Reject"
                      >
                        <X size={12} />
                      </button>

                      <button
                        onClick={() => approveMutation.mutate({ id: request.id })}
                        disabled={approveMutation.isPending}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-green-200 text-green-600 transition hover:bg-green-50 disabled:opacity-50"
                        title="Approve"
                      >
                        <Check size={12} />
                      </button>
                    </>
                  ) : (
                    <button className="text-gray-400 hover:text-gray-700">
                      <FolderOpen size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))
            )}
          </div>
        </section>

        {/* RIGHT COLUMN */}

        <div className="space-y-4">
          {/* EMPLOYEE STATUS */}

          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between px-4 pt-4">
              <h3 className="text-base font-semibold">
                Employee Status
              </h3>

              <Link
                href="/employees"
                className="flex items-center gap-1 rounded-md border border-gray-100 px-2 py-1.5 text-[10px] text-gray-500 hover:bg-gray-50"
              >
                See All
                <ArrowRight size={12} />
              </Link>
            </div>

            {/* TABS */}

            <div className="mx-4 mt-4 flex rounded-lg bg-gray-50 p-1">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveStatus(tab.key)}
                  className={`
                    flex-1 rounded-md py-2
                    text-[9px]
                    transition
                    ${activeStatus === tab.key
                      ? "bg-[#2563eb] font-medium text-white shadow-sm"
                      : "text-gray-500"
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* EMPLOYEES */}

            <div className="mt-2 px-4 pb-3">
              {dashboardLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                  <span className="ml-2 text-[10px] text-gray-500">Loading employees…</span>
                </div>
              ) : statusEmployees.length === 0 ? (
                <div className="py-8 text-center text-[10px] text-gray-400">
                  No employees in this status.
                </div>
              ) : (
                statusEmployees.map((employee, index) => (
                  <div
                    key={employee.id}
                    className="flex items-center gap-2.5 border-b border-gray-100 py-3 last:border-b-0"
                  >
                    <Avatar
                      initials={employee.initials}
                      index={index}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">
                        {employee.name}
                      </p>

                      <p className="mt-0.5 text-[9px] text-gray-400">
                        {employee.subtitle}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* PAYROLL */}

          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Payroll Overview
              </h3>

              <div className="relative">
                <select
                  value={selectedMonthValue}
                  onChange={(event) => {
                    const [year, month] = event.target.value.split("-").map(Number);
                    setSelectedMonth({ year, month });
                  }}
                  aria-label="Payroll month"
                  className="appearance-none rounded-md border border-gray-100 bg-white py-1.5 pl-2 pr-6 text-[10px] text-gray-500 focus:outline-none"
                >
                  {monthOptions.map((option) => (
                    <option
                      key={`${option.year}-${option.month}`}
                      value={`${option.year}-${String(option.month).padStart(2, "0")}`}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={11}
                  className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[10px] text-gray-500">
                Total Payroll
              </p>

              <h4 className="mt-1 text-2xl font-medium tracking-tight">
                {dashboardLoading ? "—" : formatMoney(payrollTotal, currency)}
              </h4>
            </div>

            {/* BAR */}

            <div className="mt-5 flex h-11 gap-1.5">
              <div
                className="rounded-lg bg-[#2563eb] transition-all"
                style={{ width: `${paidPercent}%` }}
              />
              <div className="flex-1 rounded-lg bg-gray-200" />
            </div>

            {/* LEGEND */}

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-sm bg-[#2563eb]" />
                  <span className="text-gray-500">
                    Paid Amount
                  </span>
                </div>

                <span className="font-medium">
                  {formatMoney(paidAmount, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-sm bg-gray-200" />
                  <span className="text-gray-500">
                    Unpaid Amount
                  </span>
                </div>

                <span className="font-medium">
                  {formatMoney(unpaidAmount, currency)}
                </span>
              </div>
            </div>

            <Link
              href="/admin/payroll"
              className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg border border-gray-200 py-2.5 text-xs font-medium transition hover:bg-gray-50"
            >
              View All
              <ArrowRight size={13} />
            </Link>
          </section>
        </div>
      </div>

      {/* REJECT MODAL */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Reject Leave Request</h3>
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Provide a reason for rejecting <span className="font-medium text-gray-700">{rejectModal.name}</span>&apos;s leave request.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-xs text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!rejectReason.trim()) return;
                  rejectMutation.mutate(
                    { id: rejectModal.id, reason: rejectReason.trim() },
                    { onSuccess: () => { setRejectModal(null); setRejectReason(""); } }
                  );
                }}
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                Reject Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   STATS CARD
========================================================= */

function StatsCard({
  icon,
  title,
  value,
  suffix,
  badge,
  badgeType,
  footer,
  footerRight,
  action = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  suffix?: string;
  badge: string;
  badgeType: "success" | "danger" | "warning";
  footer: string;
  footerRight?: string;
  action?: boolean;
}) {
  const badgeStyles = {
    success: "bg-green-50 text-green-600",
    danger: "bg-red-50 text-red-500",
    warning: "bg-yellow-50 text-yellow-600",
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-100 bg-gray-50 text-[#2563eb]">
            {icon}
          </div>

          <h3 className="text-sm font-medium">
            {title}
          </h3>
        </div>

        <div className="mt-4 flex items-end gap-2">
          <span className="text-[28px] font-medium leading-none tracking-tight">
            {value}
          </span>

          {suffix && (
            <span className="mb-0.5 text-sm text-gray-400">
              {suffix}
            </span>
          )}

          <span
            className={`
              mb-0.5 rounded px-1.5 py-1 text-[9px] font-medium
              ${badgeStyles[badgeType]}
            `}
          >
            {badge}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-4 py-2.5">
        <span className="text-[10px] text-gray-500">
          {footer}
        </span>

        {footerRight && (
          <span className="text-[10px] text-gray-500">
            {footerRight}
          </span>
        )}

        {action && (
          <button className="flex items-center gap-1 rounded border border-gray-200 bg-white px-2 py-1 text-[9px] text-gray-600 hover:bg-gray-50">
            Details
            <ArrowRight size={10} />
          </button>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
}: {
  status: LeaveStatus;
}) {
  const styles: Record<LeaveStatus, string> = {
    Pending: "bg-yellow-50 text-yellow-600",
    Approved: "bg-green-50 text-green-600",
    Rejected: "bg-red-50 text-red-500",
    Cancelled: "bg-gray-100 text-gray-500",
  };

  const dots: Record<LeaveStatus, string> = {
    Pending: "bg-yellow-500",
    Approved: "bg-green-500",
    Rejected: "bg-red-500",
    Cancelled: "bg-gray-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[9px] font-medium ${styles[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dots[status]}`}
      />

      {status}
    </span>
  );
}

/* =========================================================
   AVATAR
========================================================= */

function Avatar({
  initials,
  index = 0,
}: {
  initials: string;
  index?: number;
}) {
  const backgrounds = [
    "bg-blue-100 text-blue-600",
    "bg-purple-100 text-purple-600",
    "bg-orange-100 text-orange-600",
    "bg-green-100 text-green-600",
    "bg-pink-100 text-pink-600",
    "bg-gray-200 text-gray-600",
  ];

  return (
    <div
      className={`
        flex h-8 w-8 shrink-0 items-center justify-center
        rounded-full
        text-[9px]
        font-semibold
        ${backgrounds[index % backgrounds.length]}
      `}
    >
      {initials}
    </div>
  );
}

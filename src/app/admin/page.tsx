"use client";

import { useState } from "react";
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
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type LeaveStatus = "Pending" | "Approved" | "Rejected";

type LeaveRequest = {
  name: string;
  initials: string;
  type: string;
  date: string;
  status: LeaveStatus;
};

type Employee = {
  name: string;
  initials: string;
  date: string;
};

/* =========================================================
   DATA
========================================================= */

const leaveRequests: LeaveRequest[] = [
  {
    name: "Brooklyn Simmons",
    initials: "BS",
    type: "Annual",
    date: "20 - 22 Jan",
    status: "Pending",
  },
  {
    name: "Dianne Russell",
    initials: "DR",
    type: "Sick",
    date: "18 Jan",
    status: "Pending",
  },
  {
    name: "Leslie Alexander",
    initials: "LA",
    type: "Sick",
    date: "18 Jan",
    status: "Pending",
  },
  {
    name: "Floyd Miles",
    initials: "FM",
    type: "Annual",
    date: "12-17 Feb",
    status: "Pending",
  },
  {
    name: "Cameron Williamson",
    initials: "CW",
    type: "Annual",
    date: "1-2 Jan",
    status: "Approved",
  },
  {
    name: "Devon Lane",
    initials: "DL",
    type: "Annual",
    date: "1-2 Jan",
    status: "Rejected",
  },
  {
    name: "Albert Flores",
    initials: "AF",
    type: "Annual",
    date: "1-2 Jan",
    status: "Approved",
  },
  {
    name: "Bailey Wong",
    initials: "BW",
    type: "Annual",
    date: "1-2 Jan",
    status: "Approved",
  },
  {
    name: "Courtney Henry",
    initials: "CH",
    type: "Annual",
    date: "1-2 Jan",
    status: "Rejected",
  },
];

const employees: Employee[] = [
  {
    name: "Cody Fisher",
    initials: "CF",
    date: "Leave 18 Jan 2026",
  },
  {
    name: "Robert Fox",
    initials: "RF",
    date: "Leave 20 - 22 Jan 2026",
  },
  {
    name: "Jenny Wilson",
    initials: "JW",
    date: "Leave 19 Jan 2026",
  },
  {
    name: "Jacob Jones",
    initials: "JJ",
    date: "Leave 21-26 Jan 2026",
  },
  {
    name: "Darrell Steward",
    initials: "DS",
    date: "Leave 28-29 Feb 2026",
  },
  {
    name: "Leslie Alexander",
    initials: "LA",
    date: "Leave 1 Mar 2026",
  },
];

/* =========================================================
   DASHBOARD PAGE
========================================================= */

export default function DashboardPage() {
  const [activeStatus, setActiveStatus] = useState("On Leave");

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      {/* TOP CARDS */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatsCard
          icon={<Users size={17} />}
          title="Total Employees"
          value="128"
          badge="+12 this month"
          badgeType="success"
          footer="Active: 121"
          footerRight="Inactive: 7"
        />

        <StatsCard
          icon={<CalendarCheck size={17} />}
          title="Leave Requests"
          value="5"
          badge="28% from last month"
          badgeType="danger"
          footer="2 Fewer Request"
          action
        />

        <StatsCard
          icon={<CircleDollarSign size={17} />}
          title="Payroll Completion"
          value="98"
          suffix="/128"
          badge="76% completed"
          badgeType="warning"
          footer="30 Payment Remaining"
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

            <button className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-[#2563eb]">
              See All
              <ArrowRight size={13} />
            </button>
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
            {leaveRequests.map((request, index) => (
              <div
                key={request.name}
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
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-red-200 text-red-500 transition hover:bg-red-50"
                        title="Reject"
                      >
                        <X size={12} />
                      </button>

                      <button
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-green-200 text-green-600 transition hover:bg-green-50"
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
            ))}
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

              <button className="flex items-center gap-1 rounded-md border border-gray-100 px-2 py-1.5 text-[10px] text-gray-500 hover:bg-gray-50">
                See All
                <ArrowRight size={12} />
              </button>
            </div>

            {/* TABS */}

            <div className="mx-4 mt-4 flex rounded-lg bg-gray-50 p-1">
              {[
                "On Leave",
                "Inactive",
                "On Boarding",
              ].map((status) => (
                <button
                  key={status}
                  onClick={() =>
                    setActiveStatus(status)
                  }
                  className={`
                    flex-1 rounded-md py-2
                    text-[9px]
                    transition
                    ${activeStatus === status
                      ? "bg-[#2563eb] font-medium text-white shadow-sm"
                      : "text-gray-500"
                    }
                  `}
                >
                  {status}
                </button>
              ))}
            </div>

            {/* EMPLOYEES */}

            <div className="mt-2 px-4 pb-3">
              {employees.map((employee) => (
                <div
                  key={employee.name}
                  className="flex items-center gap-2.5 border-b border-gray-100 py-3 last:border-b-0"
                >
                  <Avatar
                    initials={employee.initials}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">
                      {employee.name}
                    </p>

                    <p className="mt-0.5 text-[9px] text-gray-400">
                      {employee.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* PAYROLL */}

          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Payroll Overview
              </h3>

              <button className="flex items-center gap-1 rounded-md border border-gray-100 px-2 py-1.5 text-[10px] text-gray-500">
                Jan 2026
                <ChevronDown size={11} />
              </button>
            </div>

            <div className="mt-5">
              <p className="text-[10px] text-gray-500">
                Total Payroll
              </p>

              <h4 className="mt-1 text-2xl font-medium tracking-tight">
                $512,872.92
              </h4>
            </div>

            {/* BAR */}

            <div className="mt-5 flex h-11 gap-1.5">
              <div className="flex-[1.7] rounded-lg bg-[#2563eb]" />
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
                  321,272.90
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
                  191,600.02
                </span>
              </div>
            </div>

            <button className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg border border-gray-200 py-2.5 text-xs font-medium transition hover:bg-gray-50">
              View All
              <ArrowRight size={13} />
            </button>
          </section>
        </div>
      </div>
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
  const styles = {
    Pending: "bg-yellow-50 text-yellow-600",
    Approved: "bg-green-50 text-green-600",
    Rejected: "bg-red-50 text-red-500",
  };

  const dots = {
    Pending: "bg-yellow-500",
    Approved: "bg-green-500",
    Rejected: "bg-red-500",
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

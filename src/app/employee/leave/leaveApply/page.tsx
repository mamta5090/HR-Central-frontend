
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Bell,
  Power,
  Settings,
  Home,
  Radio,
  Grid2X2,
  ClipboardList,
  WalletCards,
  CalendarDays,
  Clock3,
  FileText,
  Users,
  CircleHelp,
  GitBranch,
  Calendar,
  UserRound,
  Plus,
  Paperclip,
  X,
} from "lucide-react";

export default function LeaveApplyPage() {
  const [openLeave, setOpenLeave] = useState(true);
  const [openAttendance, setOpenAttendance] = useState(false);

  const [activeTab, setActiveTab] = useState("Apply");

  const [form, setForm] = useState({
    leaveType: "",
    fromDate: "",
    fromSession: "Session 1",
    toDate: "",
    toSession: "Session 2",
    contact: "",
    reason: "",
  });

  const [ccList, setCcList] = useState<string[]>([]);

  const handleChange = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddCC = () => {
    const email = window.prompt("Enter CC email");

    if (email && email.trim()) {
      setCcList((prev) => [...prev, email.trim()]);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#52627a]">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}

    
      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="min-h-screen lg:ml-[153px]">
        {/* Header */}

    
        {/* =====================================================
            CONTENT
        ===================================================== */}

        <div className="px-5 py-6">
          {/* Tabs */}

          <div className="mb-4 flex justify-center">
            <div className="flex w-[274px] overflow-hidden rounded-[3px] border border-[#d7e0e8] bg-white">
              {["Apply", "Pending", "History"].map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab)
                    }
                    className={`flex-1 border-r border-[#d7e0e8] px-4 py-1.5 text-[10px] font-medium last:border-r-0 ${
                      activeTab === tab
                        ? "bg-[#2fa4e7] text-white"
                        : "bg-white text-[#8b98a9] hover:bg-[#f7f9fb]"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          {activeTab === "Apply" && (
            <LeaveApplicationForm
              form={form}
              handleChange={handleChange}
              ccList={ccList}
              onAddCC={handleAddCC}
            />
          )}

          {activeTab === "Pending" && (
            <EmptyState
              title="Pending Leave Requests"
              description="You don't have any pending leave requests."
            />
          )}

          {activeTab === "History" && (
            <EmptyState
              title="Leave History"
              description="Your previous leave applications will appear here."
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   LEAVE APPLICATION FORM
========================================================= */

function LeaveApplicationForm({
  form,
  handleChange,
  ccList,
  onAddCC,
}: {
  form: {
    leaveType: string;
    fromDate: string;
    fromSession: string;
    toDate: string;
    toSession: string;
    contact: string;
    reason: string;
  };

  handleChange: (
    field:
      | "leaveType"
      | "fromDate"
      | "fromSession"
      | "toDate"
      | "toSession"
      | "contact"
      | "reason",
    value: string
  ) => void;

  ccList: string[];
  onAddCC: () => void;
}) {
  return (
    <div className="mx-auto max-w-[910px] border border-[#d8e0e8] bg-white">
      {/* Info */}

      <div className="mx-4 mt-3 flex items-center justify-between bg-[#fffef0] px-3 py-2.5 ">
        <p className="text-[9px] leading-4 text-[#687687]">
          Leave is earned by an employee and granted by
          the employer to take time off work. The employee
          is free to avail this leave in accordance with
          the company policy.
        </p>

        <button
          type="button"
          className="ml-4 shrink-0 text-[9px] font-medium text-[#36a5e8]"
        >
          Hide
        </button>
      </div>

      {/* Heading */}

      <div className="px-4 pt-4">
        <h2 className="text-[12px] font-semibold text-[#3e526a]">
          Applying for Leave
        </h2>
      </div>

      {/* Form */}

      <div className="px-4 pb-5 pt-4 ">
        {/* Leave Type */}

        <div className="mb-4">
          <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
            Leave type
            <span className="ml-0.5 text-red-500">
              *
            </span>
          </label>

          <select
            value={form.leaveType}
            onChange={(e) =>
              handleChange(
                "leaveType",
                e.target.value
              )
            }
            className="h-[27px] w-[168px] rounded-[2px] border border-[#cfdbe7] bg-white px-2 text-[9px] text-[#68788b] outline-none focus:border-[#45a8e7]"
          >
            <option value="">Select type</option>
            <option value="casual">Casual Leave</option>
            <option value="sick">Sick Leave</option>
            <option value="earned">Earned Leave</option>
          </select>
        </div>

        {/* Dates + Sessions */}

        <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-[168px_168px_1fr]">
          {/* From */}

          <div>
            <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
              From date
              <span className="ml-0.5 text-red-500">
                *
              </span>
            </label>

            <div className="relative">
              <input
                type="date"
                value={form.fromDate}
                onChange={(e) =>
                  handleChange(
                    "fromDate",
                    e.target.value
                  )
                }
                className="h-[27px] w-full rounded-[2px] border border-[#cfdbe7] px-2 text-[9px] text-[#68788b] outline-none focus:border-[#45a8e7]"
              />

              <Calendar
                size={13}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#7d8ea1]"
              />
            </div>
          </div>

          {/* From Session */}

          <div>
            <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
              Session
            </label>

            <select
              value={form.fromSession}
              onChange={(e) =>
                handleChange(
                  "fromSession",
                  e.target.value
                )
              }
              className="h-[27px] w-full rounded-[2px] border border-[#cfdbe7] bg-white px-2 text-[9px] text-[#68788b] outline-none focus:border-[#45a8e7]"
            >
              <option>Session 1</option>
              <option>Session 2</option>
            </select>
          </div>

          {/* Balance */}

          <div className="hidden pt-5 md:block">
            <p className="border-l border-[#d5dee7] pl-3 text-[9px] text-[#65758a]">
              Leave Balance:
            </p>

            <p className="mt-1 border-l border-[#d5dee7] pl-3 text-[9px] text-[#65758a]">
              Applying For:
            </p>
          </div>

          {/* To */}

          <div>
            <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
              To date
              <span className="ml-0.5 text-red-500">
                *
              </span>
            </label>

            <div className="relative">
              <input
                type="date"
                value={form.toDate}
                onChange={(e) =>
                  handleChange(
                    "toDate",
                    e.target.value
                  )
                }
                className="h-[27px] w-full rounded-[2px] border border-[#cfdbe7] px-2 text-[9px] text-[#68788b] outline-none focus:border-[#45a8e7]"
              />

              <Calendar
                size={13}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#7d8ea1]"
              />
            </div>
          </div>

          {/* To Session */}

          <div>
            <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
              Session
            </label>

            <select
              value={form.toSession}
              onChange={(e) =>
                handleChange(
                  "toSession",
                  e.target.value
                )
              }
              className="h-[27px] w-full rounded-[2px] border border-[#cfdbe7] bg-white px-2 text-[9px] text-[#68788b] outline-none focus:border-[#45a8e7]"
            >
              <option>Session 1</option>
              <option>Session 2</option>
            </select>
          </div>
        </div>

        {/* Applying To */}

        <div className="mt-5">
          <button
            type="button"
            className="flex items-center gap-1 text-[9px] text-[#6b7b8d]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#dfe7ef]">
              <UserRound
                size={15}
                className="text-white"
              />
            </div>

            Applying to

            <ChevronDown size={10} />
          </button>
        </div>

        {/* CC */}

        <div className="mt-4">
          <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
            CC to
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAddCC}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#9db3c8] text-[#79a0bd] transition hover:border-[#39a4e8] hover:text-[#39a4e8]"
            >
              <Plus size={15} />
            </button>

            {ccList.map((email) => (
              <span
                key={email}
                className="flex items-center gap-1 rounded-full bg-[#f1f5f8] px-2 py-1 text-[8px] text-[#63748a]"
              >
                {email}

                <X size={9} />
              </span>
            ))}

            {ccList.length === 0 && (
              <button
                type="button"
                onClick={onAddCC}
                className="text-[9px] text-[#7890a7]"
              >
                Add
              </button>
            )}
          </div>
        </div>

        {/* Contact */}

        <div className="mt-4">
          <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
            Contact details
          </label>

          <input
            type="text"
            value={form.contact}
            onChange={(e) =>
              handleChange(
                "contact",
                e.target.value
              )
            }
            className="h-[27px] w-[168px] rounded-[2px] border border-[#cfdbe7] px-2 text-[9px] outline-none focus:border-[#45a8e7]"
          />
        </div>

        {/* Reason */}

        <div className="mt-4">
          <label className="mb-1.5 block text-[9px] font-medium text-[#63748a]">
            Reason
          </label>

          <textarea
            rows={2}
            value={form.reason}
            onChange={(e) =>
              handleChange(
                "reason",
                e.target.value
              )
            }
            placeholder="Enter a reason"
            className="w-full resize-none rounded-[2px] border border-[#cfdbe7] px-2 py-2 text-[9px] text-[#68788b] outline-none placeholder:text-[#a0acb9] focus:border-[#45a8e7]"
          />
        </div>

        {/* Attachment */}

        <div className="mt-4 flex items-center gap-2">
          <label className="flex cursor-pointer items-center gap-1 text-[9px] font-medium text-[#65788c]">
            <Paperclip size={12} />

            Attach File

            <input
              type="file"
              className="hidden"
              accept=".pdf,.xls,.xlsx,.doc,.docx,.txt,.ppt,.pptx,.gif,.jpg,.jpeg,.png"
            />
          </label>

          <span className="text-[8px] text-[#9aa6b3]">
            File Types: pdf, xls, xlsx, doc, docx,
            txt, ppt, pptx, gif, jpg, jpeg, png
          </span>
        </div>

        {/* Buttons */}

        <div className="mt-8 flex justify-center gap-2">
          <button
            type="button"
            className="rounded-[3px] bg-[#2fa4e7] px-5 py-1.5 text-[9px] font-medium text-white transition hover:bg-[#218fce]"
          >
            Submit
          </button>

          <button
            type="button"
            className="rounded-[3px] border border-[#3da9e9] bg-white px-5 py-1.5 text-[9px] font-medium text-[#3da9e9] transition hover:bg-[#f0f8fd]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SIDEBAR COMPONENTS
========================================================= */

function SidebarItem({
  icon,
  label,
  href,
  hasArrow = false,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  hasArrow?: boolean;
}) {
  const content = (
    <>
      {icon}

      <span>{label}</span>

      {hasArrow && (
        <ChevronDown
          size={12}
          className="ml-auto text-[#8d9bad]"
        />
      )}
    </>
  );

  if (!href) {
    return (
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] text-[#56677e] transition hover:bg-[#f6f8fb]"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] text-[#56677e] transition hover:bg-[#f6f8fb]"
    >
      {content}
    </Link>
  );
}

function SubMenuItem({
  label,
  href,
  active = false,
}: {
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block w-full px-5 py-2 text-left text-[10px] transition ${
        active
          ? "bg-[#edf4ff] font-medium text-[#4d74d8]"
          : "text-[#64758b] hover:bg-[#f5f8fb]"
      }`}
    >
      {label}
    </Link>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto flex min-h-[400px] max-w-[910px] items-center justify-center border border-[#d8e0e8] bg-white">
      <div className="text-center">
        <CalendarDays
          size={35}
          className="mx-auto text-[#c4d0dc]"
        />

        <h2 className="mt-3 text-[13px] font-semibold text-[#40526a]">
          {title}
        </h2>

        <p className="mt-1 text-[10px] text-[#929eae]">
          {description}
        </p>
      </div>
    </div>
  );
}


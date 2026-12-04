"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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
  ChevronDown,
  ChevronRight,
  Bell,
  Power,
  Settings,
} from "lucide-react";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/auth/useLogin";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  href?: string;
  active?: boolean;
  hasArrow?: boolean;
  isOpen?: boolean;
  onClick?: () => void;
}

function SidebarItem({
  icon,
  label,
  href,
  active,
  hasArrow = false,
  isOpen = false,
  onClick,
}: SidebarItemProps) {
  const content = (
    <>
      <span
        className={`transition-colors duration-150 ${
          active ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
        }`}
      >
        {icon}
      </span>
      <span className="flex-1 text-left">{label}</span>
      {hasArrow && (
        <ChevronRight
          size={14}
          className={`text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-90 text-slate-600" : ""
          }`}
        />
      )}
    </>
  );

  const baseClasses = `group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150 ${
    active
      ? "bg-blue-50 text-blue-600 font-semibold"
      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
  }`;

  if (!href) {
    return (
      <button type="button" onClick={onClick} className={baseClasses}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href} className={baseClasses}>
      {content}
    </Link>
  );
}

function SubMenuItem({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block w-full rounded-md px-3 py-1.5 text-xs transition-colors duration-150 ${
        active
          ? "font-semibold text-blue-600 bg-blue-50/50"
          : "text-slate-500 hover:bg-slate-100/60 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );
}

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const [openLeave, setOpenLeave] = useState(true);
  const [openAttendance, setOpenAttendance] = useState(false);

  const { data: currentUser } = useCurrentUser();

  // Helper to extract user initials cleanly
  const userName = currentUser?.name || "Mamta Singh";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-slate-200/80 bg-white lg:block">
        {/* Company Logo Header */}
        <div className="flex h-16 items-center border-b border-slate-100 px-6">
          <Link href="/employee" className="flex flex-col">
            <span className="text-lg font-bold tracking-wider text-slate-900">
              JABIT
            </span>
            <span className="text-[9px] font-semibold tracking-widest text-slate-400">
              SOFT PRIVATE LIMITED
            </span>
          </Link>
        </div>

        {/* User Profile Card */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
              {userInitials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                Hi, {userName}
              </p>
              <Link
                href="/employee/profile"
                className="text-[11px] text-slate-500 hover:text-blue-600 transition-colors"
              >
                View Profile
              </Link>
            </div>

            <Link
              href="/employee/settings"
              className="text-slate-400 hover:text-slate-600 transition-colors"
              aria-label="Settings"
            >
              <Settings size={15} />
            </Link>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1 overflow-y-auto p-3 h-[calc(100vh-140px)]">
          <SidebarItem
            icon={<Home size={17} />}
            label="Home"
            href="/employee"
            active={pathname === "/employee"}
          />

          <SidebarItem
            icon={<Radio size={17} />}
            label="Engage"
            href="/employee/engage"
            active={pathname.startsWith("/employee/engage")}
          />

          <SidebarItem
            icon={<Grid2X2 size={17} />}
            label="My Worklife"
            hasArrow
          />

          <SidebarItem
            icon={<ClipboardList size={17} />}
            label="To Do"
            hasArrow
          />

          <SidebarItem
            icon={<WalletCards size={17} />}
            label="Salary"
            hasArrow
          />

          {/* Leave Accordion */}
          <div>
            <SidebarItem
              icon={<CalendarDays size={17} />}
              label="Leave"
              hasArrow
              isOpen={openLeave}
              active={pathname.startsWith("/employee/leave")}
              onClick={() => setOpenLeave((prev) => !prev)}
            />

            {openLeave && (
              <div className="ml-7 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                <SubMenuItem
                  label="Leave Apply"
                  href="/employee/leave/leaveApply"
                  active={pathname === "/employee/leave/leaveApply"}
                />
                <SubMenuItem
                  label="My Requests"
                  href="/employee/leave/myRequests"
                  active={pathname === "/employee/leave/myRequests"}
                />
                <SubMenuItem
                  label="Leave Balances"
                  href="/employee/leave/leaveBalance"
                  active={pathname === "/employee/leave/leaveBalance"}
                />
                <SubMenuItem
                  label="Leave Calendar"
                  href="/employee/leave/leaveCalender"
                  active={pathname === "/employee/leave/leaveCalender"}
                />
                <SubMenuItem
                  label="Holiday Calendar"
                  href="/employee/leave/holidayCalender"
                  active={pathname === "/employee/leave/holidayCalender"}
                />
              </div>
            )}
          </div>

          {/* Attendance Accordion */}
          <div>
            <SidebarItem
              icon={<Clock3 size={17} />}
              label="Attendance"
              hasArrow
              isOpen={openAttendance}
              active={pathname.startsWith("/employee/attendance")}
              onClick={() => setOpenAttendance((prev) => !prev)}
            />

            {openAttendance && (
              <div className="ml-7 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                <SubMenuItem
                  label="My Attendance"
                  href="/employee/attendance"
                  active={pathname === "/employee/attendance"}
                />
                <SubMenuItem
                  label="Attendance Calendar"
                  href="/employee/attendance/calendar"
                  active={pathname === "/employee/attendance/calendar"}
                />
              </div>
            )}
          </div>

          <SidebarItem
            icon={<FileText size={17} />}
            label="Document Center"
            href="/employee/documents"
            active={pathname.startsWith("/employee/documents")}
          />

          <SidebarItem
            icon={<Users size={17} />}
            label="People"
            href="/employee/people"
            active={pathname.startsWith("/employee/people")}
          />

          <SidebarItem
            icon={<CircleHelp size={17} />}
            label="Helpdesk"
            href="/employee/helpdesk"
            active={pathname.startsWith("/employee/helpdesk")}
          />

          <SidebarItem
            icon={<GitBranch size={17} />}
            label="Workflow Delegates"
            href="/employee/workflow"
            active={pathname.startsWith("/employee/workflow")}
          />
        </nav>
      </aside>

      {/* =====================================================
          MAIN CONTENT AREA
      ===================================================== */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Home size={16} />
            </div>

            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                Employee Portal
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your daily tasks, leaves, and attendance
              </p>
            </div>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="hidden items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 sm:flex"
            >
              Quick Links
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            {/* Notification Bell */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <Bell size={18} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            {/* Logout Action */}
            <button
              type="button"
              aria-label="Logout"
              className="rounded-full p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <Power size={18} />
            </button>
          </div>
        </header>

        {/* Page Body Injection */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
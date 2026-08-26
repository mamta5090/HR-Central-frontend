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
  ChevronUp,
  Bell,
  Power,
  Settings,
} from "lucide-react";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/auth/useLogin";

function SidebarItem({
  icon,
  label,
  href,
  active,
  hasArrow = false,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  active?: boolean;
  hasArrow?: boolean;
}) {
  const content = (
    <>
      <span
        className={
          active ? "text-[#3b9eea]" : "text-[#7d8b9d]"
        }
      >
        {icon}
      </span>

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
        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] transition ${
          active
            ? "bg-[#f1f7fb] font-medium text-[#3b9eea]"
            : "text-[#56677e] hover:bg-[#f6f8fb]"
        }`}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] transition ${
        active
          ? "bg-[#f1f7fb] font-medium text-[#3b9eea]"
          : "text-[#56677e] hover:bg-[#f6f8fb]"
      }`}
    >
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
      className={`block w-full px-5 py-2 text-left text-[10px] transition ${
        active
          ? "font-medium text-[#3b9eea]"
          : "text-[#64758b] hover:bg-[#f5f8fb]"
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

  const {
  data: currentUser,
  isLoading: currentUserLoading,
  isError: currentUserError,
} = useCurrentUser();

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-[#52627a]">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[220px] border-r border-[#e4e8ee] bg-white lg:block">
        {/* Logo */}

        <div className="flex h-[64px] items-center justify-center border-b border-[#eef1f4]">
          <div className="text-center">
            <div className="text-[20px] font-bold tracking-[2px] text-[#27384c]">
              JABIT
            </div>

            <div className="-mt-1 text-[6px] tracking-[1.5px] text-[#8995a6]">
              SOFT PRIVATE LIMITED
            </div>
          </div>
        </div>

        {/* Employee */}

        <div className="border-b border-[#edf0f3] px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9edf3] text-[11px] font-semibold text-[#53647b]">
              HA
            </div>

            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-[#26384d]">
                Hi  {currentUser?.name || "mamta singh"}
              </p>

              <Link
                href="/employee/profile"
                className="text-[9px] text-[#607089] hover:text-[#3b9eea]"
              >
                View My Info
              </Link>
            </div>

            <Settings
              size={14}
              className="ml-auto shrink-0 text-[#98a5b6]"
            />
          </div>
        </div>

        {/* Navigation */}

        <nav className="py-4">
          <SidebarItem
            icon={<Home size={16} />}
            label="Home"
            href="/employee"
            active={pathname === "/employee"}
          />

          <SidebarItem
            icon={<Radio size={16} />}
            label="Engage"
            href="/employee/engage"
            active={pathname.startsWith("/employee/engage")}
          />

          <SidebarItem
            icon={<Grid2X2 size={16} />}
            label="My Worklife"
            hasArrow
          />

          <SidebarItem
            icon={<ClipboardList size={16} />}
            label="To do"
            hasArrow
          />

          <SidebarItem
            icon={<WalletCards size={16} />}
            label="Salary"
            hasArrow
          />

          {/* Leave */}

          <div>
            <button
              type="button"
              onClick={() => setOpenLeave((prev) => !prev)}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] text-[#56677e] hover:bg-[#f6f8fb]"
            >
              <CalendarDays size={16} />

              <span>Leave</span>

              <span className="ml-auto">
                {openLeave ? (
                  <ChevronUp size={13} />
                ) : (
                  <ChevronDown size={13} />
                )}
              </span>
            </button>

            {openLeave && (
              <div className="ml-[28px] border-l border-[#e6eaf0]">
                <SubMenuItem
                  label="Leave Apply"
                  href="/employee/leave/leaveApply"
                  active={pathname === "/employee/leave/leaveApply"}
                />

                <SubMenuItem
                  label="Leave Balances"
                  href="/employee/leave/leaveBalance"
                  active={pathname === "/employee/leave/leaveBalance"}
                />

                <SubMenuItem
                  label="Leave Calendar"
                  href="/employee/leave/calendar"
                  active={pathname === "/employee/leave/calendar"}
                />

                <SubMenuItem
                  label="Holiday Calendar"
                  href="/employee/holidays"
                  active={pathname === "/employee/holidays"}
                />
              </div>
            )}
          </div>

          {/* Attendance */}

          <div>
            <button
              type="button"
              onClick={() =>
                setOpenAttendance((prev) => !prev)
              }
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[11px] text-[#56677e] hover:bg-[#f6f8fb]"
            >
              <Clock3 size={16} />

              <span>Attendance</span>

              <span className="ml-auto">
                {openAttendance ? (
                  <ChevronUp size={13} />
                ) : (
                  <ChevronDown size={13} />
                )}
              </span>
            </button>

            {openAttendance && (
              <div className="ml-[28px] border-l border-[#e6eaf0]">
                <SubMenuItem
                  label="My Attendance"
                  href="/employee/attendance"
                  active={pathname === "/employee/attendance"}
                />

                <SubMenuItem
                  label="Attendance Calendar"
                  href="/employee/attendance/calendar"
                  active={
                    pathname ===
                    "/employee/attendance/calendar"
                  }
                />
              </div>
            )}
          </div>

          <SidebarItem
            icon={<FileText size={16} />}
            label="Document Center"
            href="/employee/documents"
            active={pathname.startsWith(
              "/employee/documents"
            )}
          />

          <SidebarItem
            icon={<Users size={16} />}
            label="People"
            href="/employee/people"
            active={pathname.startsWith("/employee/people")}
          />

          <SidebarItem
            icon={<CircleHelp size={16} />}
            label="Helpdesk"
            href="/employee/helpdesk"
            active={pathname.startsWith(
              "/employee/helpdesk"
            )}
          />

          <SidebarItem
            icon={<GitBranch size={16} />}
            label="Workflow Delegates"
            href="/employee/workflow"
            active={pathname.startsWith(
              "/employee/workflow"
            )}
          />
        </nav>
      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="min-h-screen lg:ml-[220px]">
        {/* HEADER */}

        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#e5e9ee] bg-white px-4 sm:px-6 lg:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e7f4f5]">
              <Home
                size={15}
                className="text-[#3e8290]"
              />
            </div>

            <div>
              <p className="text-[13px] font-medium text-[#354860]">
                Employee Dashboard
              </p>

              <p className="hidden text-[9px] text-[#9aa5b3] sm:block">
                Manage your work and attendance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              className="hidden text-[11px] text-[#607089] sm:block"
            >
              Quick Links
              <ChevronDown
                size={12}
                className="ml-1 inline-block"
              />
            </button>

            <button
              type="button"
              className="relative"
              aria-label="Notifications"
            >
              <Bell
                size={17}
                className="text-[#8c9aad]"
              />

              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#e85c5c]" />
            </button>

            <button
              type="button"
              aria-label="Logout"
            >
              <Power
                size={17}
                className="text-[#8c9aad]"
              />
            </button>
          </div>
        </header>

        {/* PAGE */}

        <div className="p-4 sm:p-5 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
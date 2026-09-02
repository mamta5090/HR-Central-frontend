"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  WalletCards,
  Search,
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeft,
  CalendarDays,
  FileText,
  Wallet,
} from "lucide-react";

/* =========================================================
   SIDEBAR ITEM
========================================================= */

function SidebarItem({
  icon,
  label,
  href,
  active = false,
  notification = false,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  active?: boolean;
  notification?: boolean;
}) {
  const content = (
    <span
      className={`
        group flex w-full items-center justify-between
        rounded-lg px-3 py-2.5
        text-left text-xs
        transition-all duration-200
        ${
          active
            ? "bg-[#EFF6FF] font-medium text-[#2563EB]"
            : "text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#111827]"
        }
      `}
    >
      <div className="flex items-center gap-3">
        <span
          className={`
            transition-colors duration-200
            ${
              active
                ? "text-[#2563EB]"
                : "text-[#6B7280] group-hover:text-[#2563EB]"
            }
          `}
        >
          {icon}
        </span>

        <span>{label}</span>
      </div>

      {notification && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-semibold text-white">
          99
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className="w-full">
      {content}
    </button>
  );
}

/* =========================================================
   AVATAR
========================================================= */

function Avatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[9px] font-semibold text-[#2563EB]">
      {initials}
    </div>
  );
}

/* =========================================================
   DASHBOARD LAYOUT
========================================================= */

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <main className="min-h-screen bg-[#F3F4F6] text-[#171717]">
      <div className="flex min-h-screen w-full overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_18px_50px_rgba(0,0,0,0.08)]">
        {/* =====================================================
            MOBILE OVERLAY
        ===================================================== */}

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* =====================================================
            SIDEBAR
        ===================================================== */}

        <aside
          className={`
            fixed left-0 top-0 z-40 h-screen w-[250px]
            border-r border-[#E5E7EB] bg-white
            transition-transform duration-300
            lg:relative lg:h-auto lg:translate-x-0
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <div className="flex h-full flex-col px-4 py-5">
            {/* =================================================
                LOGO / BRAND
            ================================================= */}

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                {/* Logo Icon */}
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] shadow-sm">
                  <span className="text-base font-bold text-white">
                    J
                  </span>
                </div>

                {/* Brand Text */}
                <div>
                  <h1 className="text-[17px] font-bold tracking-tight text-[#111827]">
                    JabitSoft
                  </h1>

                  <p className="text-[9px] font-medium text-[#9CA3AF]">
                    Human Resource Management
                  </p>
                </div>
              </div>

              {/* Desktop Close Sidebar */}
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="hidden rounded-lg p-1.5 text-[#9CA3AF] transition hover:bg-[#F3F4F6] hover:text-[#2563EB] lg:block"
              >
                <PanelLeftClose size={16} />
              </button>
            </div>

            {/* =================================================
                MAIN MENU
            ================================================= */}

            <div className="mt-9">
              <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                Main Menu
              </p>

              <nav className="space-y-1">
                {/* Dashboard */}

                <SidebarItem
                  icon={<LayoutDashboard size={17} />}
                  label="Dashboard"
                  href="/admin"
                  active={isActive("/admin")}
                />

                {/* Departments */}

                <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Departments"
                  href="/admin/departments"
                  active={isActive("/admin/departments")}
                />

                {/* Add Employee */}

                <SidebarItem
                  icon={<Users size={17} />}
                  label="Add Employee"
                  href="/admin/employees/add"
                  active={isActive("/admin/employees/add")}
                />

                {/* Designation */}

                <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Designation"
                  href="/admin/designations"
                  active={isActive("/admin/designations")}
                />

                {/* Leave Types */}

                <SidebarItem
                  icon={<CalendarDays size={17} />}
                  label="Leave Types"
                  href="/admin/leave-types"
                  active={isActive("/admin/leave-types")}
                />

                {/* Leave Policies */}

                <SidebarItem
                  icon={<FileText size={17} />}
                  label="Leave Policies"
                  href="/admin/leave-policies"
                  active={isActive("/admin/leave-policies")}
                />

                {/* Leave Balances */}

                <SidebarItem
                  icon={<Wallet size={17} />}
                  label="Leave Balances"
                  href="/admin/leave-balances"
                  active={isActive("/admin/leave-balances")}
                />

                {/* Leave Requests */}

                <SidebarItem
                  icon={<CalendarDays size={17} />}
                  label="Leave Requests"
                  href="/admin/leave-requests"
                  active={isActive("/admin/leave-requests")}
                  notification={true}
                />

                {/* Leave Calendar */}

                <SidebarItem
                  icon={<CalendarDays size={17} />}
                  label="Leave Calendar"
                  href="/admin/leave-calendar"
                  active={isActive("/admin/leave-calendar")}
                />
              </nav>
            </div>

            {/* =================================================
                OTHER MENU
            ================================================= */}

            <div className="mt-8">
              <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                Other
              </p>
            </div>

            {/* =================================================
                SPACER
            ================================================= */}

            <div className="flex-1" />

            {/* =================================================
                UPGRADE CARD
            ================================================= */}

            <div className="relative mb-4 overflow-hidden rounded-xl bg-gradient-to-br from-[#2563EB] to-[#60A5FA] p-4 text-white">
              {/* Decorative Circle */}

              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/10" />

              <div className="relative">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                  <Users size={16} />
                </div>

                <h3 className="text-sm font-semibold">
                  Save 20% on your annual
                </h3>

                <p className="mt-1 text-[10px] leading-relaxed text-white/80">
                  Upgrade to a full year for more value,
                  savings, and uninterrupted access.
                </p>

                <button
                  type="button"
                  className="mt-3 w-full rounded-lg bg-white py-2 text-xs font-medium text-[#2563EB] transition hover:bg-[#F8FAFC]"
                >
                  Upgrade Now
                </button>
              </div>
            </div>

            {/* =================================================
                PROFILE
            ================================================= */}

            <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
              <div className="flex items-center gap-2.5">
                <Avatar initials="WD" />

                <div>
                  <p className="text-xs font-semibold text-[#111827]">
                    William Dolaz
                  </p>

                  <p className="text-[9px] text-[#9CA3AF]">
                    HR Manager
                  </p>
                </div>
              </div>

              <ChevronDown
                size={15}
                className="text-[#9CA3AF]"
              />
            </div>
          </div>
        </aside>

        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}

        <section className="min-w-0 flex-1">
          {/* ===================================================
              HEADER
          =================================================== */}

          <header className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-5 py-4 sm:px-7 lg:px-8">
            {/* LEFT SIDE */}

            <div className="flex items-center gap-3">
              {/* Mobile Sidebar Button */}

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-[#E5E7EB] p-2 text-[#6B7280] transition hover:bg-[#F8FAFC] hover:text-[#2563EB] lg:hidden"
              >
                <Menu size={18} />
              </button>

              {/* Desktop Sidebar Open Button */}

              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="hidden rounded-lg border border-[#E5E7EB] p-2 text-[#6B7280] transition hover:bg-[#F8FAFC] hover:text-[#2563EB] lg:block"
                >
                  <PanelLeft size={17} />
                </button>
              )}

              {/* Page Title */}

              <h2 className="text-xl font-semibold tracking-tight text-[#111827] sm:text-2xl">
                {pathname === "/admin" && "Dashboard"}

                {pathname === "/admin/departments" &&
                  "Departments"}

                {pathname === "/admin/designations" &&
                  "Designations"}

                {pathname === "/admin/employees/add" &&
                  "Add Employee"}

                {pathname === "/admin/leave-types" &&
                  "Leave Types"}

                {pathname === "/admin/leave-policies" &&
                  "Leave Policies"}

                {pathname === "/admin/leave-balances" &&
                  "Leave Balances"}

                {pathname === "/admin/leave-requests" &&
                  "Leave Requests"}

                {pathname === "/admin/leave-calendar" &&
                  "Leave Calendar"}
              </h2>
            </div>

            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="hidden w-[280px] items-center gap-2 rounded-lg bg-[#F8FAFC] px-3 py-2.5 sm:flex">
              <Search
                size={15}
                className="text-[#9CA3AF]"
              />

              <input
                type="text"
                placeholder="Search"
                className="w-full bg-transparent text-xs text-[#111827] outline-none placeholder:text-[#9CA3AF]"
              />
            </div>

            {/* Mobile Search */}

            <button
              type="button"
              className="rounded-lg bg-[#F8FAFC] p-2.5 text-[#6B7280] transition hover:text-[#2563EB] sm:hidden"
            >
              <Search size={17} />
            </button>
          </header>

          {/* =================================================
              PAGE CONTENT
          ================================================= */}

          {children}
        </section>
      </div>
    </main>
  );
}
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  WalletCards,
  Bell,
  CircleHelp,
  Settings,
  Search,
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeft,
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
        rounded-lg px-2.5 py-2.5
        text-left text-xs
        transition
        ${active
          ? "bg-gray-100 font-medium text-gray-900"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
        }
      `}
    >
      <div className="flex items-center gap-3">
        <span
          className={`
            ${active
              ? "text-[#2563eb]"
              : "text-gray-500 group-hover:text-gray-900"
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

  return <button className="w-full">{content}</button>;
}

/* =========================================================
   AVATAR
========================================================= */

function Avatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[9px] font-semibold text-blue-600">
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
    <main className="min-h-screen bg-[#f3f4f6] text-[#171717]">
      <div className="flex min-h-[calc(100vh-24px)] w-full overflow-hidden border border-gray-200 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.08)]">
        {/* MOBILE OVERLAY */}

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* SIDEBAR */}

        <aside
          className={`
            fixed left-0 top-0 z-40 h-screen w-[250px]
            border-r border-gray-100 bg-white
            transition-transform duration-300
            lg:relative lg:h-auto lg:translate-x-0
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <div className="flex h-full flex-col px-4 py-5">
            {/* LOGO */}

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563eb]">
                  <span className="text-lg font-bold text-white">E</span>
                </div>

                <div>
                  <h1 className="text-[17px] font-bold tracking-tight">
                    EasyTeam
                  </h1>
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                className="hidden rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 lg:block"
              >
                <PanelLeftClose size={16} />
              </button>
            </div>

            {/* MENU */}

            <div className="mt-9">
              <p className="mb-3 px-2 text-[9px] font-medium uppercase tracking-wide text-gray-400">
                Main Menu
              </p>

              <nav className="space-y-1">
                <SidebarItem
                  icon={<LayoutDashboard size={17} />}
                  label="Dashboard"
                  href="/"
                  active={isActive("/")}
                />

                {/* <SidebarItem
                  icon={<Users size={17} />}
                  label="Employees"
                  href="/employees"
                  active={isActive("/employees")}
                />

                <SidebarItem
                  icon={<CalendarDays size={17} />}
                  label="Leave Management"
                />

                <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Payroll"
                /> */}

                <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Departments"
                  href="/departments"
                  active={isActive("/departments")}
                />

                 <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Add Employee"
                  href="/employees/add"
                  active={isActive("/employees/add")}
                />

                <SidebarItem
                  icon={<WalletCards size={17} />}
                  label="Designation"
                  href="/designations"
                  active={isActive("/designations")}
                />
              </nav>
            </div>

            {/* OTHER */}

            <div className="mt-8">
              <p className="mb-3 px-2 text-[9px] font-medium uppercase tracking-wide text-gray-400">
                Other
              </p>

              {/* <nav className="space-y-1">
                <SidebarItem
                  icon={<Bell size={17} />}
                  label="Notifications"
                  notification
                />

                <SidebarItem
                  icon={<CircleHelp size={17} />}
                  label="Help & Support"
                />

                <SidebarItem
                  icon={<Settings size={17} />}
                  label="Settings"
                />
              </nav> */}
            </div>

            {/* SPACER */}

            <div className="flex-1" />

            {/* UPGRADE CARD */}

            <div className="relative mb-4 overflow-hidden rounded-xl bg-gradient-to-br from-[#2563eb] to-[#60a5fa] p-4 text-white">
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

              <button className="mt-3 w-full rounded-lg bg-white py-2 text-xs font-medium text-[#2563eb] transition hover:bg-gray-100">
                Upgrade Now
              </button>
            </div>

            {/* PROFILE */}

            <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-2.5">
              <div className="flex items-center gap-2.5">
                <Avatar initials="WD" />

                <div>
                  <p className="text-xs font-semibold">
                    William Dolaz
                  </p>

                  <p className="text-[9px] text-gray-400">
                    HR Manager
                  </p>
                </div>
              </div>

              <ChevronDown
                size={15}
                className="text-gray-400"
              />
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <section className="min-w-0 flex-1">
          {/* HEADER */}

          <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
              >
                <Menu size={18} />
              </button>

              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="hidden rounded-lg border border-gray-200 p-2 text-gray-500 lg:block"
                >
                  <PanelLeft size={17} />
                </button>
              )}

              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {pathname === "/" && "Dashboard"}
                {pathname === "/employees" && "Employees"}
                {pathname === "/departments" && "Departments"}
              </h2>
            </div>

            {/* SEARCH */}

            <div className="hidden w-[280px] items-center gap-2 rounded-lg bg-gray-50 px-3 py-2.5 sm:flex">
              <Search
                size={15}
                className="text-gray-400"
              />

              <input
                type="text"
                placeholder="Search"
                className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
            </div>

            <button className="rounded-lg bg-gray-50 p-2.5 sm:hidden">
              <Search size={17} />
            </button>
          </header>

          {/* PAGE CONTENT */}

          {children}
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  Target,
  Users,
} from "lucide-react";

const modules = [
  {
    title: "Employee management",
    description: "Manage employee accounts and view team members.",
    href: "/employees",
    detail: "Open employee directory",
  },
  {
    title: "Attendance",
    description: "Review attendance across your team.",
    href: "#team-attendance",
    detail: "Team attendance",
  },
  {
    title: "Leave",
    description: "Review and respond to leave requests.",
    href: "#leave",
    detail: "Approve or reject leave",
  },
  {
    title: "Payroll",
    description: "View payroll information and payment status.",
    href: "#payroll",
    detail: "Payroll overview",
  },
  {
    title: "Recruitment",
    description: "Track recruitment and open positions.",
    href: "#recruitment",
    detail: "Recruitment overview",
  },
  {
    title: "Reports",
    description: "Review workforce and HR reports.",
    href: "#reports",
    detail: "Reports overview",
  },
];

const teamTools = [
  { title: "View team members", href: "/employees", icon: <Users size={18} /> },
  { title: "Team attendance", href: "#team-attendance", icon: <CalendarDays size={18} /> },
  { title: "Approve/reject leave", href: "#leave", icon: <CalendarCheck size={18} /> },
  { title: "Manage team goals", href: "#goals", icon: <Target size={18} /> },
  { title: "Performance reviews", href: "#performance", icon: <ChartNoAxesCombined size={18} /> },
];

const emptyStates = [
  { id: "team-attendance", title: "Team attendance" },
  { id: "leave", title: "Leave requests" },
  { id: "payroll", title: "Payroll" },
  { id: "recruitment", title: "Recruitment" },
  { id: "reports", title: "Reports" },
  { id: "goals", title: "Team goals" },
  { id: "performance", title: "Performance reviews" },
];

export default function HRDashboardPage() {
  return (
    <div className="space-y-6 p-5 sm:p-7 lg:p-8">
      <section>
        <h1 className="text-xl font-semibold">HR workspace</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your people operations from one place.
        </p>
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
        {emptyStates.map((item) => (
          <div
            id={item.id}
            key={item.id}
            className="scroll-mt-6 rounded-xl border border-gray-200 bg-white p-5"
          >
            <h2 className="font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-gray-500">
              This area is ready for its workflow and data integration.
            </p>
            <p className="mt-5 rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-400">
              No {item.title.toLowerCase()} data yet.
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}

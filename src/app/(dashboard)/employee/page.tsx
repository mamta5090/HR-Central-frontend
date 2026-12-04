import Link from "next/link";
import { ArrowRight } from "lucide-react";

const sections = [
  {
    id: "profile",
    title: "Own profile",
    description: "View your personal and work information.",
  },
  {
    id: "attendance",
    title: "Own attendance",
    description: "Check your attendance records.",
  },
  {
    id: "leave",
    title: "Leave requests",
    description: "Review and manage your leave requests.",
  },
  {
    id: "payslips",
    title: "Payslips",
    description: "Access your payslips and payment details.",
  },
  {
    id: "performance",
    title: "Performance information",
    description: "Review your goals and performance feedback.",
  },
];

export default function EmployeeDashboardPage() {
  return (
    <div className="space-y-6 p-5 sm:p-7 lg:p-8">
      <section>
        <h1 className="text-xl font-semibold">My workspace</h1>
        <p className="mt-1 text-sm text-gray-500">
          Your profile, attendance, leave, payroll, and performance.
        </p>
      </section>

      <section
        aria-label="Employee dashboard"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {sections.map((section) => (
          <Link
            key={section.id}
            href={`#${section.id}`}
            className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm"
          >
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-2 text-sm text-gray-500">{section.description}</p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
              View details
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <div
            id={section.id}
            key={section.id}
            className="scroll-mt-6 rounded-xl border border-gray-200 bg-white p-5"
          >
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-2 text-sm text-gray-500">{section.description}</p>
            <p className="mt-5 rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-400">
              Your {section.title.toLowerCase()} will appear here.
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}

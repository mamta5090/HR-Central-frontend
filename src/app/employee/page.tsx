"use client";

import {
  CalendarCheck,
  CalendarOff,
  Clock3,
  BriefcaseBusiness,
  UserRound,
  ArrowRight,
  Megaphone,
} from "lucide-react";

export default function EmployeeDashboard() {
  const upcomingHolidays = [
    {
      date: "26",
      month: "JAN",
      day: "Mon",
      title: "Republic Day",
    },
    {
      date: "04",
      month: "MAR",
      day: "Wed",
      title: "Holi",
    },
    {
      date: "03",
      month: "APR",
      day: "Fri",
      title: "Good Friday",
    },
    {
      date: "15",
      month: "AUG",
      day: "Sat",
      title: "Independence Day",
    },
  ];

  return (
    <div className="space-y-5">
      {/* =====================================================
          WELCOME
      ===================================================== */}

      <section className="rounded-md border border-[#e1e6eb] bg-white px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-[11px] text-[#8996a8]">
              Monday, 24 August 2026
            </p>

            <h1 className="text-[20px] font-semibold text-[#34465d] sm:text-[21px]">
              Good Morning, Mamta Singh 👋
            </h1>

            <p className="mt-1 text-[11px] text-[#8290a3]">
              Welcome back! Here&apos;s what&apos;s happening
              with your work today.
            </p>
          </div>

          <button
            type="button"
            className="flex w-fit items-center gap-2 rounded-[4px] bg-[#3b9eea] px-4 py-2 text-[11px] font-medium text-white transition hover:bg-[#278edb]"
          >
            <UserRound size={14} />

            View Profile
          </button>
        </div>
      </section>

      {/* =====================================================
          STAT CARDS
      ===================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          icon={<CalendarCheck size={19} />}
          title="Attendance"
          value="22"
          subtitle="Days Present"
          iconBg="bg-[#eef7ef]"
          iconColor="text-[#57945e]"
        />

        <DashboardCard
          icon={<CalendarOff size={19} />}
          title="Leave Balance"
          value="12"
          subtitle="Days Available"
          iconBg="bg-[#f8f2e8]"
          iconColor="text-[#a77a32]"
        />

        <DashboardCard
          icon={<Clock3 size={19} />}
          title="Working Hours"
          value="7h 42m"
          subtitle="Today's Hours"
          iconBg="bg-[#eef4fa]"
          iconColor="text-[#4c86b7]"
        />

        <DashboardCard
          icon={<BriefcaseBusiness size={19} />}
          title="Tasks"
          value="8"
          subtitle="Pending Tasks"
          iconBg="bg-[#f5eeee]"
          iconColor="text-[#a15e5e]"
        />
      </section>

      {/* =====================================================
          ATTENDANCE + PROFILE
      ===================================================== */}

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Attendance */}

        <div className="rounded-md border border-[#dfe5eb] bg-white xl:col-span-2">
          <div className="flex flex-col gap-2 border-b border-[#edf0f3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[13px] font-semibold text-[#40526a]">
                Today&apos;s Attendance
              </h2>

              <p className="mt-1 text-[10px] text-[#8b98aa]">
                Monday, 24 August 2026
              </p>
            </div>

            <button
              type="button"
              className="w-fit text-[10px] font-medium text-[#329ce9]"
            >
              View Attendance
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
            <AttendanceBox
              title="Check In"
              value="09:32 AM"
              status="On Time"
              statusClass="text-[#4f9560]"
            />

            <AttendanceBox
              title="Check Out"
              value="--:--"
              status="Not Checked Out"
              statusClass="text-[#9b8a67]"
            />

            <AttendanceBox
              title="Working Time"
              value="7h 42m"
              status="In Progress"
              statusClass="text-[#4b88b5]"
            />
          </div>

          <div className="mx-5 mb-5 flex flex-col gap-3 rounded-[4px] bg-[#f8fafc] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] text-[#8996a8]">
                Attendance Status
              </p>

              <p className="mt-1 text-[12px] font-medium text-[#44566d]">
                Present
              </p>
            </div>

            <button
              type="button"
              className="w-fit rounded-[3px] border border-[#3b9eea] px-4 py-1.5 text-[10px] font-medium text-[#3b9eea] transition hover:bg-[#3b9eea] hover:text-white"
            >
              Check Out
            </button>
          </div>
        </div>

        {/* Profile */}

        <div className="rounded-md border border-[#dfe5eb] bg-white">
          <div className="border-b border-[#edf0f3] px-5 py-4">
            <h2 className="text-[13px] font-semibold text-[#40526a]">
              My Profile
            </h2>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e9edf3] text-sm font-semibold text-[#53647b]">
                HM
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#34465d]">
                  Mamta Singh
                </p>

                <p className="mt-1 text-[10px] text-[#8996a8]">
                  Software Developer
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <ProfileRow
                label="Employee ID"
                value="EMP001"
              />

              <ProfileRow
                label="Department"
                value="IT"
              />

              <ProfileRow
                label="Designation"
                value="Developer"
              />

              <ProfileRow
                label="Joining Date"
                value="10 Jan 2025"
              />
            </div>

            <button
              type="button"
              className="mt-5 flex w-full items-center justify-center gap-2 border border-[#dbe2e9] py-2 text-[10px] font-medium text-[#4c6179] transition hover:bg-[#f8fafc]"
            >
              View Full Profile

              <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          LOWER SECTION
      ===================================================== */}

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Leave */}

        <div className="rounded-md border border-[#dfe5eb] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf0f3] px-5 py-4">
            <div>
              <h2 className="text-[13px] font-semibold text-[#40526a]">
                Leave Summary
              </h2>

              <p className="mt-1 text-[10px] text-[#8996a8]">
                Current leave balance
              </p>
            </div>

            <button
              type="button"
              className="text-[10px] text-[#329ce9]"
            >
              Apply Leave
            </button>
          </div>

          <div className="space-y-4 p-5">
            <LeaveProgress
              title="Casual Leave"
              used={3}
              total={6}
            />

            <LeaveProgress
              title="Sick Leave"
              used={1}
              total={6}
            />

            <LeaveProgress
              title="Earned Leave"
              used={2}
              total={10}
            />
          </div>
        </div>

        {/* Holidays */}

        <div className="rounded-md border border-[#dfe5eb] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf0f3] px-5 py-4">
            <div>
              <h2 className="text-[13px] font-semibold text-[#40526a]">
                Upcoming Holidays
              </h2>

              <p className="mt-1 text-[10px] text-[#8996a8]">
                Holiday calendar 2026
              </p>
            </div>

            <button
              type="button"
              className="text-[10px] text-[#329ce9]"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-[#f0f2f5]">
            {upcomingHolidays.map((holiday) => (
              <div
                key={`${holiday.month}-${holiday.date}`}
                className="flex items-center gap-3 px-5 py-3"
              >
                <div className="w-[36px] text-center">
                  <p className="text-[9px] font-medium text-[#8996a8]">
                    {holiday.month}
                  </p>

                  <p className="text-[15px] font-semibold text-[#52647a]">
                    {holiday.date}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium text-[#53657c]">
                    {holiday.title}
                  </p>

                  <p className="mt-0.5 text-[9px] text-[#9aa5b3]">
                    {holiday.day}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}

        <div className="rounded-md border border-[#dfe5eb] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf0f3] px-5 py-4">
            <div>
              <h2 className="text-[13px] font-semibold text-[#40526a]">
                Announcements
              </h2>

              <p className="mt-1 text-[10px] text-[#8996a8]">
                Latest company updates
              </p>
            </div>

            <Megaphone
              size={15}
              className="text-[#8d9bad]"
            />
          </div>

          <div className="space-y-4 p-5">
            <Announcement
              title="Independence Day Holiday"
              date="20 Aug 2026"
              description="Office will remain closed on 15 August."
            />

            <Announcement
              title="Monthly Town Hall"
              date="18 Aug 2026"
              description="Join the monthly company town hall meeting."
            />

            <Announcement
              title="Performance Review"
              date="12 Aug 2026"
              description="Quarterly performance reviews are now open."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

function DashboardCard({
  icon,
  title,
  value,
  subtitle,
  iconBg,
  iconColor,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-[#dfe5eb] bg-white px-5 py-4">
      <div>
        <p className="text-[10px] text-[#8996a8]">
          {title}
        </p>

        <p className="mt-1 text-[21px] font-semibold text-[#40526a]">
          {value}
        </p>

        <p className="mt-1 text-[9px] text-[#9aa5b3]">
          {subtitle}
        </p>
      </div>

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg} ${iconColor}`}
      >
        {icon}
      </div>
    </div>
  );
}

function AttendanceBox({
  title,
  value,
  status,
  statusClass,
}: {
  title: string;
  value: string;
  status: string;
  statusClass: string;
}) {
  return (
    <div className="rounded-[4px] border border-[#e6ebf0] p-4">
      <p className="text-[10px] text-[#8996a8]">
        {title}
      </p>

      <p className="mt-2 text-[18px] font-semibold text-[#40526a]">
        {value}
      </p>

      <p className={`mt-1 text-[9px] ${statusClass}`}>
        {status}
      </p>
    </div>
  );
}

function ProfileRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#f0f2f5] pb-2">
      <span className="text-[9px] text-[#929eae]">
        {label}
      </span>

      <span className="text-[10px] font-medium text-[#52647a]">
        {value}
      </span>
    </div>
  );
}

function LeaveProgress({
  title,
  used,
  total,
}: {
  title: string;
  used: number;
  total: number;
}) {
  const remaining = total - used;
  const percentage = (used / total) * 100;

  return (
    <div>
      <div className="mb-1 flex justify-between">
        <span className="text-[10px] text-[#63748a]">
          {title}
        </span>

        <span className="text-[9px] text-[#929eae]">
          {remaining} days left
        </span>
      </div>

      <div className="h-[5px] overflow-hidden rounded-full bg-[#edf0f3]">
        <div
          className="h-full rounded-full bg-[#72a9d4]"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

function Announcement({
  title,
  date,
  description,
}: {
  title: string;
  date: string;
  description: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eef5fa]">
        <Megaphone
          size={13}
          className="text-[#5787ad]"
        />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-medium text-[#52647a]">
          {title}
        </p>

        <p className="mt-1 text-[9px] leading-4 text-[#929eae]">
          {description}
        </p>

        <p className="mt-1 text-[8px] text-[#a0a9b5]">
          {date}
        </p>
      </div>
    </div>
  );
}
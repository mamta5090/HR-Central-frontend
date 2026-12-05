export type DashboardPerson = {
  id: string;
  name: string;
  initials: string;
  subtitle: string;
};

export type DashboardRecentLeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type DashboardRecentLeave = {
  id: string;
  employeeName: string;
  employeeInitials: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  totalDays: number;
  status: DashboardRecentLeaveStatus;
};

export type DashboardJobReport = {
  id: string;
  title: string;
  status: string;
  department: { id: string; name: string } | null;
  applications: number;
  shortlisted: number;
  selected: number;
  rejected: number;
  hired: number;
};

export type DashboardSummary = {
  employees: {
    total: number;
    active: number;
    inactive: number;
    newThisMonth: number;
    onLeaveToday: number;
  };
  employeeStatus: {
    onLeave: DashboardPerson[];
    inactive: DashboardPerson[];
    onboarding: DashboardPerson[];
  };
  leave: {
    pending: number;
    approved: number;
    rejected: number;
    total: number;
    recent: DashboardRecentLeave[];
  };
  attendance: {
    date: string;
    present: number;
    late: number;
    halfDay: number;
    absent: number;
    onLeave: number;
    workingMinutes: number;
  };
  payroll: {
    year: number;
    month: number;
    employees: number;
    gross: number;
    deductions: number;
    net: number;
    paidEmployees: number;
    paidSalary: number;
    pendingEmployees: number;
    pendingSalary: number;
    currencyCode: string;
  };
  recruitment: {
    totalOpenings: number;
    totalApplications: number;
    applied: number;
    shortlisted: number;
    interviewScheduled: number;
    selected: number;
    rejected: number;
    hired: number;
    jobs: DashboardJobReport[];
  };
  onboarding: {
    total: number;
    completed: number;
    inProgress: number;
    pendingTasks: number;
    overdueTasks: number;
  };
  upcomingHolidays: {
    id: string;
    title: string;
    date: string;
    category: string;
  }[];
};

export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "HALF_DAY"
  | "LATE"
  | "ON_LEAVE";

export type TodayAttendanceStatus = AttendanceStatus | "NOT_MARKED";

export type AttendanceEmployee = {
  id: string;
  name: string;
  loginId: string;
  email: string;
  departmentId: string | null;
  department: { id: string; name: string } | null;
};

export type AttendanceRecord = {
  id: string | null;
  employeeId: string;
  attendanceDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  workingMinutes: number;
  status: AttendanceStatus;
  notes: string | null;
  employee: AttendanceEmployee;
  isVirtual?: boolean;
};

export type AttendanceSummary = {
  present: number;
  late: number;
  halfDay: number;
  absent: number;
  onLeave: number;
  workingMinutes: number;
};

export type AttendanceListParams = {
  date?: string;
  month?: string;
  employeeId?: string;
  departmentId?: string;
  search?: string;
  status?: AttendanceStatus | "";
  page?: number;
  limit?: number;
};

export type AttendanceListResponse = {
  items: AttendanceRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: AttendanceSummary;
  date?: string;
  month?: string;
};

export type MyAttendanceResponse = {
  month: string;
  items: AttendanceRecord[];
  leaveDates: string[];
  summary: AttendanceSummary;
};

export type TodayAttendanceResponse = {
  status: TodayAttendanceStatus;
  attendance: AttendanceRecord | null;
  workingMinutes: number;
};

export type ManualAttendancePayload = {
  employeeId: string;
  date: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: AttendanceStatus;
  notes: string;
};

export type MonthlyAttendanceReport = {
  month: string;
  summary: AttendanceSummary;
  employeeCount: number;
  items: AttendanceRecord[];
};

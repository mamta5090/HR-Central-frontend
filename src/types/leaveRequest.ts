export type LeaveRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type LeaveSession =
  | "FULL_DAY"
  | "FIRST_HALF"
  | "SECOND_HALF";

export type LeaveRequest = {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  fromSession: LeaveSession;
  toSession: LeaveSession;
  totalDays: number;
  contactDetails: string | null;
  reason: string;
  documentUrl: string | null;
  status: LeaveRequestStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  approvalRemarks: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  leaveType?: {
    id: string;
    name: string;
    code: string;
    category?: string;
  };
  employee?: {
    id: string;
    name: string;
    email: string;
    departmentId?: string | null;
    managerId?: string | null;
    department?: { id: string; name: string } | null;
  };
  approvalHistory?: {
    id: string;
    action: "SUBMITTED" | "APPROVED" | "REJECTED" | "CANCELLED";
    remarks: string | null;
    createdAt: string;
    actor?: { id: string; name: string; role: string } | null;
  }[];
};

export type ApplyLeavePayload = {
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  fromSession?: LeaveSession;
  toSession?: LeaveSession;
  contactDetails?: string;
  reason: string;
  ccRecipients?: string[];
  documentUrl?: string;
};

export type LeaveRequestFilters = {
  employeeId?: string;
  departmentId?: string;
  leaveTypeId?: string;
  status?: LeaveRequestStatus;
  fromDate?: string;
  toDate?: string;
  search?: string;
};

export type LeaveReport = {
  summary: {
    year: number;
    requests: number;
    days: number;
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  };
  monthly: {
    month: number;
    requests: number;
    days: number;
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  }[];
  byLeaveType: {
    leaveTypeId: string;
    name: string;
    code: string;
    requests: number;
    days: number;
    approvedDays: number;
  }[];
};

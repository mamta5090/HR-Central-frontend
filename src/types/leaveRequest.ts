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
  };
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

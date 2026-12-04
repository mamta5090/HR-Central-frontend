export type LeaveCategory =
  | "PERSONAL"
  | "SICK"
  | "EARNED"
  | "RESTRICTED"
  | "LOSS_OF_PAY"
  | "MATERNITY"
  | "PATERNITY"
  | "COMP_OFF"
  | "OTHER";

export type AccrualType = "YEARLY" | "MONTHLY" | "QUARTERLY" | "NONE";

export type LeaveType = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  category: LeaveCategory;
  isPaid: boolean;
  allowHalfDay: boolean;
  requiresApproval: boolean;
  requiresDocument: boolean;
  canEmployeeApply: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    policyRules: number;
    balances: number;
    leaveRequests: number;
  };
  policyRules?: { policy: { id: string; name: string } }[];
};

export type CreateLeaveTypePayload = {
  name: string;
  code: string;
  description?: string | null;
  category?: LeaveCategory;
  isPaid?: boolean;
  allowHalfDay?: boolean;
  requiresApproval?: boolean;
  requiresDocument?: boolean;
  canEmployeeApply?: boolean;
};

export type UpdateLeaveTypePayload = Partial<CreateLeaveTypePayload>;

export type PolicyRule = {
  id: string;
  policyId: string;
  leaveTypeId: string;
  allocation: number;
  accrualType: AccrualType;
  carryForward: boolean;
  maxCarryForward: number | null;
  encashmentAllowed: boolean;
  allowNegativeBalance: boolean;
  leaveType?: {
    id: string;
    name: string;
    code: string;
    category?: LeaveCategory;
  };
};

export type LeavePolicy = {
  id: string;
  name: string;
  description: string | null;
  year: number;
  isActive: boolean;
  rules?: PolicyRule[];
  assignments?: LeavePolicyAssignment[];
  _count?: {
    rules: number;
    assignments: number;
  };
  createdAt?: string;
  updatedAt?: string;
};

export type LeavePolicyAssignmentType =
  | "ALL_EMPLOYEES"
  | "DEPARTMENT"
  | "DESIGNATION"
  | "EMPLOYEE";

export type LeavePolicyAssignment = {
  id: string;
  policyId: string;
  type: LeavePolicyAssignmentType;
  employeeId: string | null;
  departmentId: string | null;
  designationId: string | null;
  employee?: { id: string; name: string; email: string } | null;
  department?: { id: string; name: string } | null;
  designation?: { id: string; name: string } | null;
};

export type PolicyAssignmentCandidate = {
  id: string;
  name: string;
  email: string;
  departmentId: string | null;
  designationId: string | null;
  department?: { id: string; name: string } | null;
  designation?: { id: string; name: string } | null;
};

export type CreatePolicyAssignmentPayload = {
  policyId: string;
  type: LeavePolicyAssignmentType;
  employeeId?: string;
  departmentId?: string;
  designationId?: string;
};

export type CreatePolicyPayload = {
  name: string;
  description?: string | null;
  year: number;
};

export type UpdatePolicyPayload = Partial<CreatePolicyPayload>;

export type CreatePolicyRulePayload = {
  leaveTypeId: string;
  allocation: number;
  accrualType?: AccrualType;
  carryForward?: boolean;
  maxCarryForward?: number | null;
  encashmentAllowed?: boolean;
  allowNegativeBalance?: boolean;
};

export type LeaveBalance = {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  year: number;
  allocated: number;
  used: number;
  pending: number;
  remaining: number;
  employee?: {
    id: string;
    name: string;
    email: string;
  };
  leaveType?: {
    id: string;
    name: string;
    code: string;
    category?: LeaveCategory;
    isPaid?: boolean;
  };
};

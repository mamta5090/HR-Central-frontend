export type PayrollStatus = "DRAFT" | "PROCESSED" | "PAID";
export type LwpDeductionBasis = "BASIC" | "GROSS";

export type PayrollSettings = {
  id: string;
  companyName: string;
  companyAddress: string | null;
  taxRegistrationId: string | null;
  currencyCode: string;
  weeklyOffDays: number[];
  lwpDeductionBasis: LwpDeductionBasis;
};

export type SalaryAmounts = {
  basicSalary: number;
  hra: number;
  allowances: number;
  monthlyBonus: number;
  otherDeductions: number;
  pfRate: number | null;
  professionalTax: number;
};

export type SalaryStructure = SalaryAmounts & {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  _count?: { revisions: number };
};

export type SalaryRevision = SalaryAmounts & {
  id: string;
  employeeId: string;
  salaryStructureId: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  revisionReason: string | null;
  salaryStructure: { id: string; name: string };
  createdBy?: { id: string; name: string } | null;
  createdAt: string;
};

export type PayrollEmployee = {
  id: string;
  name: string;
  email: string;
  loginId: string;
  joiningDate: string | null;
  resignationDate: string | null;
  exitDate: string | null;
  employmentStatus: string;
  department: { id: string; name: string } | null;
  designation: { id: string; name: string } | null;
  salaryRevisions: (SalaryRevision & {
    salaryStructure: { id: string; name: string };
  })[];
};

export type PayrollRecord = {
  id: string;
  employeeId: string;
  salaryRevisionId: string;
  year: number;
  month: number;
  status: PayrollStatus;
  scheduledWorkDays: string | number;
  attendanceDays: string | number;
  paidLeaveDays: string | number;
  unpaidLeaveDays: string | number;
  absentDays: string | number;
  unrecordedDays: string | number;
  basicSalary: string | number;
  hra: string | number;
  allowances: string | number;
  bonus: string | number;
  grossSalary: string | number;
  pfDeduction: string | number;
  professionalTax: string | number;
  otherDeductions: string | number;
  unpaidLeaveDeduction: string | number;
  attendanceDeduction: string | number;
  totalDeductions: string | number;
  netSalary: string | number;
  salaryStructureName: string;
  employeeSnapshot: {
    id: string;
    name: string;
    email: string;
    loginId: string;
    department: string | null;
    designation: string | null;
  };
  companySnapshot: {
    companyName: string;
    companyAddress: string | null;
    taxRegistrationId: string | null;
    currencyCode: string;
  };
  notes: string | null;
  processedAt: string | null;
  paidAt: string | null;
  employee: {
    id: string;
    name: string;
    email: string;
    loginId: string;
    department: { id: string; name: string } | null;
    designation: { id: string; name: string } | null;
  };
  salaryRevision: SalaryRevision;
  history: {
    id: string;
    action: "GENERATED" | "UPDATED" | "PROCESSED" | "PAID";
    changes: Record<string, unknown> | null;
    createdAt: string;
    actor: { id: string; name: string; role: string } | null;
  }[];
};

export type PayrollFilters = {
  year?: number;
  month?: number;
  employeeId?: string;
  departmentId?: string;
  status?: PayrollStatus | "";
  search?: string;
};

export type PayrollReport = {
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
};

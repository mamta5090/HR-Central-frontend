import { api } from "@/lib/axios";
import type {
  PayrollEmployee,
  PayrollFilters,
  PayrollRecord,
  PayrollReport,
  PayrollSettings,
  SalaryAmounts,
  SalaryRevision,
  SalaryStructure,
} from "@/types/payroll";

type DataResponse<T> = { success: boolean; data: T };

export const getPayrollSettings = async () => {
  const response = await api.get<DataResponse<PayrollSettings>>("/payroll/settings");
  return response.data.data;
};

export const updatePayrollSettings = async (data: Partial<PayrollSettings>) => {
  const response = await api.put<DataResponse<PayrollSettings>>("/payroll/settings", data);
  return response.data.data;
};

export const getSalaryStructures = async () => {
  const response = await api.get<DataResponse<SalaryStructure[]>>("/payroll/structures");
  return response.data.data;
};

export const createSalaryStructure = async (
  data: SalaryAmounts & { name: string; description?: string }
) => {
  const response = await api.post<DataResponse<SalaryStructure>>("/payroll/structures", data);
  return response.data.data;
};

export const updateSalaryStructure = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<SalaryAmounts & { name: string; description: string | null; isActive: boolean }>;
}) => {
  const response = await api.patch<DataResponse<SalaryStructure>>(`/payroll/structures/${id}`, data);
  return response.data.data;
};

export const getPayrollEmployees = async (params?: { search?: string; departmentId?: string }) => {
  const response = await api.get<DataResponse<PayrollEmployee[]>>("/payroll/employees", { params });
  return response.data.data;
};

export const getEmployeeSalaryHistory = async (employeeId: string) => {
  const response = await api.get<DataResponse<{
    employee: Pick<PayrollEmployee, "id" | "name" | "email" | "loginId">;
    history: SalaryRevision[];
  }>>(`/payroll/employees/${employeeId}/salaries`);
  return response.data.data;
};

export const assignEmployeeSalary = async ({
  employeeId,
  data,
}: {
  employeeId: string;
  data: {
    salaryStructureId: string;
    effectiveFrom: string;
    revisionReason?: string;
  } & Partial<SalaryAmounts>;
}) => {
  const response = await api.post<DataResponse<SalaryRevision>>(
    `/payroll/employees/${employeeId}/salaries`,
    data
  );
  return response.data.data;
};

export const getPayrollRecords = async (filters: PayrollFilters) => {
  const response = await api.get<DataResponse<PayrollRecord[]>>("/payroll/records", {
    params: filters,
  });
  return response.data.data;
};

export const getMyPayrollRecords = async () => {
  const response = await api.get<DataResponse<PayrollRecord[]>>("/payroll/my/records");
  return response.data.data;
};

export const getPayrollReport = async (
  year: number,
  month: number,
  filters?: PayrollFilters
) => {
  const response = await api.get<DataResponse<PayrollReport>>("/payroll/reports/monthly", {
    params: { ...filters, year, month },
  });
  return response.data.data;
};

export const generatePayroll = async (year: number, month: number) => {
  const response = await api.post<DataResponse<{
    year: number;
    month: number;
    generatedCount: number;
    existingCount: number;
    skippedWithoutSalary: number;
    records: PayrollRecord[];
  }>>("/payroll/records/generate", { year, month });
  return response.data.data;
};

export const updatePayrollRecord = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<{
    basicSalary: number;
    hra: number;
    allowances: number;
    bonus: number;
    pfDeduction: number;
    professionalTax: number;
    otherDeductions: number;
    unpaidLeaveDeduction: number;
    attendanceDeduction: number;
    notes: string | null;
  }>;
}) => {
  const response = await api.patch<DataResponse<PayrollRecord>>(`/payroll/records/${id}`, data);
  return response.data.data;
};

export const processPayrollRecord = async (id: string) => {
  const response = await api.patch<DataResponse<PayrollRecord>>(`/payroll/records/${id}/process`);
  return response.data.data;
};

export const markPayrollPaid = async (id: string) => {
  const response = await api.patch<DataResponse<PayrollRecord>>(`/payroll/records/${id}/paid`);
  return response.data.data;
};

export const downloadPayslip = async (id: string, isEmployee = false) => {
  const endpoint = isEmployee
    ? `/payroll/my/records/${id}/payslip`
    : `/payroll/records/${id}/payslip`;
  const response = await api.get<Blob>(endpoint, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  const disposition = response.headers["content-disposition"] as string | undefined;
  const suppliedName = disposition?.match(/filename="?([^";]+)"?/i)?.[1];
  link.download = suppliedName?.replace(/[^a-zA-Z0-9._-]/g, "_") || `payslip-${id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

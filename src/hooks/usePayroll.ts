"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignEmployeeSalary,
  createSalaryStructure,
  generatePayroll,
  getEmployeeSalaryHistory,
  getMyPayrollRecords,
  getPayrollEmployees,
  getPayrollRecords,
  getPayrollReport,
  getPayrollSettings,
  getSalaryStructures,
  markPayrollPaid,
  processPayrollRecord,
  updatePayrollRecord,
  updatePayrollSettings,
  updateSalaryStructure,
} from "@/services/payroll.service";
import type { PayrollFilters } from "@/types/payroll";

const payrollKeys = {
  all: ["payroll"] as const,
  settings: () => [...payrollKeys.all, "settings"] as const,
  structures: () => [...payrollKeys.all, "structures"] as const,
  employees: (params?: { search?: string; departmentId?: string }) =>
    [...payrollKeys.all, "employees", params] as const,
  salaryHistory: (employeeId: string) =>
    [...payrollKeys.all, "salary-history", employeeId] as const,
  records: (filters: PayrollFilters) =>
    [...payrollKeys.all, "records", filters] as const,
  report: (year: number, month: number, filters?: PayrollFilters) =>
    [...payrollKeys.all, "report", year, month, filters] as const,
  mine: () => [...payrollKeys.all, "mine"] as const,
};

const invalidatePayroll = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: payrollKeys.all });

export const usePayrollSettings = (enabled = true) =>
  useQuery({
    queryKey: payrollKeys.settings(),
    queryFn: getPayrollSettings,
    enabled,
  });

export const useUpdatePayrollSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePayrollSettings,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useSalaryStructures = () =>
  useQuery({ queryKey: payrollKeys.structures(), queryFn: getSalaryStructures });

export const useCreateSalaryStructure = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSalaryStructure,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useUpdateSalaryStructure = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSalaryStructure,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const usePayrollEmployees = (
  params?: { search?: string; departmentId?: string },
  enabled = true
) =>
  useQuery({
    queryKey: payrollKeys.employees(params),
    queryFn: () => getPayrollEmployees(params),
    enabled,
  });

export const useEmployeeSalaryHistory = (employeeId?: string, enabled = true) =>
  useQuery({
    queryKey: payrollKeys.salaryHistory(employeeId ?? ""),
    queryFn: () => {
      if (!employeeId) throw new Error("An employee ID is required.");
      return getEmployeeSalaryHistory(employeeId);
    },
    enabled: Boolean(employeeId) && enabled,
  });

export const useAssignEmployeeSalary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignEmployeeSalary,
    onSuccess: (_, variables) => {
      void invalidatePayroll(queryClient);
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.salaryHistory(variables.employeeId),
      });
    },
  });
};

export const usePayrollRecords = (filters: PayrollFilters, enabled = true) =>
  useQuery({
    queryKey: payrollKeys.records(filters),
    queryFn: () => getPayrollRecords(filters),
    enabled,
  });

export const usePayrollReport = (
  year: number,
  month: number,
  enabled = true,
  filters?: PayrollFilters
) =>
  useQuery({
    queryKey: payrollKeys.report(year, month, filters),
    queryFn: () => getPayrollReport(year, month, filters),
    enabled,
  });

export const useGeneratePayroll = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ year, month }: { year: number; month: number }) =>
      generatePayroll(year, month),
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useUpdatePayrollRecord = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePayrollRecord,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useProcessPayrollRecord = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: processPayrollRecord,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useMarkPayrollPaid = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markPayrollPaid,
    onSuccess: () => invalidatePayroll(queryClient),
  });
};

export const useMyPayrollRecords = (enabled = true) =>
  useQuery({
    queryKey: payrollKeys.mine(),
    queryFn: getMyPayrollRecords,
    enabled,
  });

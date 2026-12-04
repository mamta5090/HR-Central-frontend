"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getEmployees,
  getEmployeeById,
  getMyEmployeeProfile,
  createEmployee,
  updateEmployee,
  updateMyEmployeeProfile,
  deleteEmployee,
} from "@/services/employee.service";

import type {
  EmployeeFilters,
  CreateEmployeePayload,
  UpdateEmployeePayload,
} from "@/types/employee";

/* =========================================================
   EMPLOYEE QUERY KEYS
========================================================= */

export const employeeKeys = {
  all: ["employees"] as const,

  list: (filters: EmployeeFilters = {}) =>
    [...employeeKeys.all, "list", filters] as const,

  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,

  me: () => [...employeeKeys.all, "me"] as const,
};

/* =========================================================
   GET ALL EMPLOYEES
========================================================= */

export const useEmployees = (
  filters: EmployeeFilters = {},
  enabled = true
) => {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: () => getEmployees(filters),
    enabled,
  });
};

/* =========================================================
   GET EMPLOYEE BY ID
========================================================= */

export const useEmployee = (id?: string) => {
  return useQuery({
    queryKey: employeeKeys.detail(id || ""),
    queryFn: () => getEmployeeById(id as string),
    enabled: !!id,
  });
};

export const useMyEmployeeProfile = () =>
  useQuery({
    queryKey: employeeKeys.me(),
    queryFn: getMyEmployeeProfile,
  });

export const useUpdateMyEmployeeProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyEmployeeProfile,
    onSuccess: (employee) => {
      queryClient.setQueryData(employeeKeys.me(), employee);
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};

/* =========================================================
   CREATE EMPLOYEE
========================================================= */

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateEmployeePayload
    ) => createEmployee(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: employeeKeys.list(),
      });
    },
  });
};

/* =========================================================
   UPDATE EMPLOYEE
========================================================= */

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateEmployeePayload;
    }) => updateEmployee(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: employeeKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(
          variables.id
        ),
      });
    },
  });
};

/* =========================================================
   DELETE EMPLOYEE
========================================================= */

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteEmployee(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: employeeKeys.list(),
      });
    },
  });
};
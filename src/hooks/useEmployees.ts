"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "@/services/employee.service";

import type {
  CreateEmployeePayload,
  UpdateEmployeePayload,
} from "@/types/employee";

/* =========================================================
   EMPLOYEE QUERY KEYS
========================================================= */

export const employeeKeys = {
  all: ["employees"] as const,

  list: () =>
    [...employeeKeys.all, "list"] as const,

  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,
};

/* =========================================================
   GET ALL EMPLOYEES
========================================================= */

export const useEmployees = () => {
  return useQuery({
    queryKey: employeeKeys.list(),
    queryFn: getEmployees,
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
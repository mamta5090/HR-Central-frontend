"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createEmployee,
  deleteEmployee,
  deleteEmployeeDocument,
  getEmployeeById,
  getEmployees,
  getMyEmployeeProfile,
  updateEmployee,
  updateMyEmployeeProfile,
  uploadEmployeeDocument,
  uploadEmployeeProfilePicture,
} from "@/services/employee.service";
import type {
  EmployeeListParams,
  UpdateEmployeePayload,
} from "@/types/employee";

export const employeeKeys = {
  all: ["employees"] as const,
  list: (params: EmployeeListParams = {}) =>
    [...employeeKeys.all, "list", params] as const,
  detail: (id: string) => [...employeeKeys.all, "detail", id] as const,
  me: () => [...employeeKeys.all, "me"] as const,
};

const invalidateEmployeeQueries = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: employeeKeys.all });

export const useEmployees = (
  params: EmployeeListParams = {},
  enabled = true
) =>
  useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => getEmployees(params),
    enabled,
  });

export const useEmployee = (id?: string, enabled = true) =>
  useQuery({
    queryKey: employeeKeys.detail(id || ""),
    queryFn: () => {
      if (!id) throw new Error("An employee ID is required");
      return getEmployeeById(id);
    },
    enabled: Boolean(id) && enabled,
  });

export const useMyEmployeeProfile = (enabled = true) =>
  useQuery({
    queryKey: employeeKeys.me(),
    queryFn: getMyEmployeeProfile,
    enabled,
  });

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => invalidateEmployeeQueries(queryClient),
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEmployeePayload }) =>
      updateEmployee(id, data),
    onSuccess: (_, { id }) => {
      void invalidateEmployeeQueries(queryClient);
      void queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) });
    },
  });
};

export const useUpdateMyEmployeeProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyEmployeeProfile,
    onSuccess: (employee) => {
      queryClient.setQueryData(employeeKeys.me(), employee);
      void queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => invalidateEmployeeQueries(queryClient),
  });
};

export const useUploadEmployeeProfilePicture = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      uploadEmployeeProfilePicture(id, file),
    onSuccess: (employee) => {
      queryClient.setQueryData(employeeKeys.detail(employee.id), employee);
      void invalidateEmployeeQueries(queryClient);
    },
  });
};

export const useUploadEmployeeDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      uploadEmployeeDocument(id, file),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: employeeKeys.me() });
    },
  });
};

export const useDeleteEmployeeDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEmployeeDocument,
    onSuccess: () => invalidateEmployeeQueries(queryClient),
  });
};

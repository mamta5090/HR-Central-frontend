"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDepartment,
  deleteDepartment,
  getDepartmentById,
  getDepartments,
  updateDepartment,
} from "@/services/department.service";
import type {
  CreateDepartmentPayload,
  DepartmentListParams,
  UpdateDepartmentPayload,
} from "@/types/department";

export const departmentKeys = {
  all: ["departments"] as const,
  list: (params: DepartmentListParams = {}) =>
    [...departmentKeys.all, "list", params] as const,
  detail: (id: string) => [...departmentKeys.all, "detail", id] as const,
};

const invalidateDepartmentData = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
    queryClient.invalidateQueries({ queryKey: ["designations"] }),
    queryClient.invalidateQueries({ queryKey: ["employees"] }),
  ]);
};

export const useDepartments = (params: DepartmentListParams = {}) =>
  useQuery({
    queryKey: departmentKeys.list(params),
    queryFn: () => getDepartments(params),
  });

export const useDepartment = (id?: string, enabled = true) =>
  useQuery({
    queryKey: departmentKeys.detail(id || ""),
    queryFn: () => {
      if (!id) throw new Error("A department ID is required");
      return getDepartmentById(id);
    },
    enabled: Boolean(id) && enabled,
  });

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDepartmentPayload) => createDepartment(data),
    onSuccess: () => invalidateDepartmentData(queryClient),
  });
};

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDepartmentPayload }) =>
      updateDepartment({ id, data }),
    onSuccess: (_, { id }) => {
      void invalidateDepartmentData(queryClient);
      void queryClient.invalidateQueries({ queryKey: departmentKeys.detail(id) });
    },
  });
};

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDepartment(id),
    onSuccess: () => invalidateDepartmentData(queryClient),
  });
};

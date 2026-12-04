"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDesignation,
  deleteDesignation,
  getDesignationById,
  getDesignations,
  updateDesignation,
} from "@/services/designation.service";
import type {
  CreateDesignationPayload,
  DesignationListParams,
  UpdateDesignationPayload,
} from "@/types/designation";

export const designationKeys = {
  all: ["designations"] as const,
  list: (params: DesignationListParams = {}) =>
    [...designationKeys.all, "list", params] as const,
  detail: (id: string) => [...designationKeys.all, "detail", id] as const,
};

const invalidateDesignationData = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: designationKeys.all }),
    queryClient.invalidateQueries({ queryKey: ["employees"] }),
  ]);
};

export const useDesignations = (params: DesignationListParams = {}) =>
  useQuery({
    queryKey: designationKeys.list(params),
    queryFn: () => getDesignations(params),
  });

export const useDesignation = (id?: string) =>
  useQuery({
    queryKey: designationKeys.detail(id || ""),
    queryFn: () => {
      if (!id) throw new Error("A designation ID is required");
      return getDesignationById(id);
    },
    enabled: Boolean(id),
  });

export const useCreateDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDesignationPayload) => createDesignation(data),
    onSuccess: () => invalidateDesignationData(queryClient),
  });
};

export const useUpdateDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDesignationPayload }) =>
      updateDesignation(id, data),
    onSuccess: (_, { id }) => {
      void invalidateDesignationData(queryClient);
      void queryClient.invalidateQueries({ queryKey: designationKeys.detail(id) });
    },
  });
};

export const useDeleteDesignation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDesignation(id),
    onSuccess: () => invalidateDesignationData(queryClient),
  });
};

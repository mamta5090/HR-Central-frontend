"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createDesignation,
  deleteDesignation,
  getDesignationById,
  getDesignations,
  updateDesignation,
} from "@/services/designation.service";

import {
  CreateDesignationPayload,
  UpdateDesignationPayload,
} from "@/types/designation";

export const designationKeys = {
  all: ["designations"] as const,

  list: () => [...designationKeys.all, "list"] as const,

  detail: (id: string) =>
    [...designationKeys.all, "detail", id] as const,
};

// GET ALL
export const useDesignations = () => {
  return useQuery({
    queryKey: designationKeys.list(),
    queryFn: getDesignations,
  });
};

// GET BY ID
export const useDesignation = (id: string) => {
  return useQuery({
    queryKey: designationKeys.detail(id),
    queryFn: () => getDesignationById(id),
    enabled: !!id,
  });
};

// CREATE
export const useCreateDesignation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDesignationPayload) =>
      createDesignation(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: designationKeys.list(),
      });
    },
  });
};

// UPDATE
export const useUpdateDesignation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateDesignationPayload;
    }) => updateDesignation(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: designationKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(variables.id),
      });
    },
  });
};

// DELETE
export const useDeleteDesignation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDesignation(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: designationKeys.list(),
      });
    },
  });
};
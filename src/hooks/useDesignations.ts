"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getDesignations,
  getDesignationById,
  createDesignation,
  updateDesignation,
  deleteDesignation,
} from "@/services/designation.service";

import {
  getDepartments,
} from "@/services/department.service";

import {
  CreateDesignationPayload,
  UpdateDesignationPayload,
} from "@/types/designation";

/* =========================================================
   DESIGNATION QUERY KEYS
========================================================= */

export const designationKeys = {
  all: ["designations"] as const,

  list: () =>
    [...designationKeys.all, "list"] as const,

  detail: (id: string) =>
    [...designationKeys.all, "detail", id] as const,
};

/* =========================================================
   DEPARTMENT QUERY KEYS
========================================================= */

export const departmentKeys = {
  all: ["departments"] as const,

  list: () =>
    [...departmentKeys.all, "list"] as const,

  detail: (id: string) =>
    [...departmentKeys.all, "detail", id] as const,
};

/* =========================================================
   GET ALL DESIGNATIONS
========================================================= */

export const useDesignations = () => {
  return useQuery({
    queryKey: designationKeys.list(),
    queryFn: getDesignations,
  });
};

/* =========================================================
   GET DESIGNATION BY ID
========================================================= */

export const useDesignation = (id?: string) => {
  return useQuery({
    queryKey: designationKeys.detail(id || ""),
    queryFn: () => getDesignationById(id as string),
    enabled: !!id,
  });
};

/* =========================================================
   CREATE DESIGNATION
========================================================= */

export const useCreateDesignation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateDesignationPayload
    ) => createDesignation(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: designationKeys.list(),
      });
    },
  });
};

/* =========================================================
   UPDATE DESIGNATION
========================================================= */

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
        queryKey: designationKeys.detail(
          variables.id
        ),
      });
    },
  });
};

/* =========================================================
   DELETE DESIGNATION
========================================================= */

export const useDeleteDesignation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteDesignation(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: designationKeys.list(),
      });
    },
  });
};

/* =========================================================
   GET ALL DEPARTMENTS
========================================================= */

export const useDepartments = () => {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: getDepartments,
  });
};
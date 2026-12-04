"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getLeaveTypes,
  getActiveLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
  activateLeaveType,
  deactivateLeaveType,
} from "@/services/leaveType.service";

import {
  CreateLeaveTypePayload,
  UpdateLeaveTypePayload,
} from "@/types/leave";

/* =========================================================
   QUERY KEYS
========================================================= */

export const leaveTypeKeys = {
  all: ["leaveTypes"] as const,

  list: () => [...leaveTypeKeys.all, "list"] as const,

  active: () => [...leaveTypeKeys.all, "active"] as const,

  detail: (id: string) =>
    [...leaveTypeKeys.all, "detail", id] as const,
};

/* =========================================================
   GET ALL LEAVE TYPES
========================================================= */

export const useLeaveTypes = () => {
  return useQuery({
    queryKey: leaveTypeKeys.list(),
    queryFn: getLeaveTypes,
  });
};

/* =========================================================
   GET ACTIVE LEAVE TYPES
========================================================= */

export const useActiveLeaveTypes = () => {
  return useQuery({
    queryKey: leaveTypeKeys.active(),
    queryFn: getActiveLeaveTypes,
  });
};

/* =========================================================
   GET LEAVE TYPE BY ID
========================================================= */

export const useLeaveType = (id?: string) => {
  return useQuery({
    queryKey: leaveTypeKeys.detail(id || ""),
    queryFn: () => getLeaveTypeById(id as string),
    enabled: !!id,
  });
};

/* =========================================================
   CREATE LEAVE TYPE
========================================================= */

export const useCreateLeaveType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLeaveTypePayload) =>
      createLeaveType(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.active(),
      });
    },
  });
};

/* =========================================================
   UPDATE LEAVE TYPE
========================================================= */

export const useUpdateLeaveType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateLeaveTypePayload;
    }) => updateLeaveType(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.active(),
      });

      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.detail(variables.id),
      });
    },
  });
};

/* =========================================================
   ACTIVATE / DEACTIVATE LEAVE TYPE
========================================================= */

export const useToggleLeaveType = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      active,
    }: {
      id: string;
      active: boolean;
    }) =>
      active
        ? activateLeaveType(id)
        : deactivateLeaveType(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leaveTypeKeys.active(),
      });
    },
  });
};

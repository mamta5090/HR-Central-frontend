"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  applyLeave,
  getMyLeaveRequests,
  getAllLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  cancelLeaveRequest,
} from "@/services/leaveRequest.service";

import { ApplyLeavePayload } from "@/types/leaveRequest";

export const leaveRequestKeys = {
  all: ["leaveRequests"] as const,

  mine: () => [...leaveRequestKeys.all, "mine"] as const,
};

export const useMyLeaveRequests = () => {
  return useQuery({
    queryKey: leaveRequestKeys.mine(),
    queryFn: getMyLeaveRequests,
  });
};

export const useAllLeaveRequests = () => {
  return useQuery({
    queryKey: [...leaveRequestKeys.all, "all"],
    queryFn: getAllLeaveRequests,
  });
};

export const useApplyLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ApplyLeavePayload) =>
      applyLeave(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveRequestKeys.mine(),
      });

      queryClient.invalidateQueries({
        queryKey: ["leaveBalances"],
      });
    },
  });
};

export const useApproveLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approveLeaveRequest(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...leaveRequestKeys.all, "all"],
      });
    },
  });
};

export const useRejectLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      rejectLeaveRequest(id, reason),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...leaveRequestKeys.all, "all"],
      });
    },
  });
};

export const useCancelLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelLeaveRequest(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveRequestKeys.mine(),
      });

      queryClient.invalidateQueries({
        queryKey: [...leaveRequestKeys.all, "all"],
      });

      queryClient.invalidateQueries({
        queryKey: ["leaveBalances"],
      });
    },
  });
};

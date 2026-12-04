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
  getLeaveReport,
} from "@/services/leaveRequest.service";

import {
  ApplyLeavePayload,
  LeaveRequestFilters,
} from "@/types/leaveRequest";

export const leaveRequestKeys = {
  all: ["leaveRequests"] as const,

  mine: () => [...leaveRequestKeys.all, "mine"] as const,
  report: (year: number) => [...leaveRequestKeys.all, "report", year] as const,
};

export const useMyLeaveRequests = () => {
  return useQuery({
    queryKey: leaveRequestKeys.mine(),
    queryFn: getMyLeaveRequests,
  });
};

export const useAllLeaveRequests = (filters?: LeaveRequestFilters) => {
  return useQuery({
    queryKey: [...leaveRequestKeys.all, "all", filters],
    queryFn: () => getAllLeaveRequests(filters),
  });
};

export const useLeaveReport = (
  year: number,
  filters?: LeaveRequestFilters
) =>
  useQuery({
    queryKey: [...leaveRequestKeys.report(year), filters],
    queryFn: () => getLeaveReport(year, filters),
  });

export const useApplyLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ApplyLeavePayload) =>
      applyLeave(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveRequestKeys.all,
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
    mutationFn: ({ id, approvalRemarks }: { id: string; approvalRemarks?: string }) =>
      approveLeaveRequest(id, approvalRemarks),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveRequestKeys.all,
      });
      queryClient.invalidateQueries({ queryKey: ["leaveBalances"] });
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
        queryKey: leaveRequestKeys.all,
      });
      queryClient.invalidateQueries({ queryKey: ["leaveBalances"] });
    },
  });
};

export const useCancelLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelLeaveRequest(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leaveRequestKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: ["leaveBalances"],
      });
    },
  });
};

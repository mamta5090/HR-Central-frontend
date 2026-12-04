"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  checkIn,
  checkOut,
  createManualAttendance,
  getAttendanceRecords,
  getMonthlyAttendanceReport,
  getMyAttendance,
  getTodayAttendance,
  updateAttendance,
} from "@/services/attendance.service";
import type {
  AttendanceListParams,
  ManualAttendancePayload,
} from "@/types/attendance";

export const attendanceKeys = {
  all: ["attendance"] as const,
  today: () => [...attendanceKeys.all, "today"] as const,
  mine: (month?: string) => [...attendanceKeys.all, "mine", month ?? "current"] as const,
  list: (params: AttendanceListParams, team: boolean) =>
    [...attendanceKeys.all, team ? "team" : "list", params] as const,
  monthlyReport: (month: string) =>
    [...attendanceKeys.all, "monthly-report", month] as const,
};

const invalidateAttendance = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
};

export const useTodayAttendance = (enabled = true) =>
  useQuery({
    queryKey: attendanceKeys.today(),
    queryFn: getTodayAttendance,
    enabled,
    refetchInterval: 60_000,
  });

export const useMyAttendance = (month?: string, enabled = true) =>
  useQuery({
    queryKey: attendanceKeys.mine(month),
    queryFn: () => getMyAttendance(month),
    enabled,
  });

export const useAttendanceRecords = (
  params: AttendanceListParams,
  enabled = true,
  team = false
) =>
  useQuery({
    queryKey: attendanceKeys.list(params, team),
    queryFn: () => getAttendanceRecords(params, team),
    enabled,
  });

export const useMonthlyAttendanceReport = (month: string, enabled = true) =>
  useQuery({
    queryKey: attendanceKeys.monthlyReport(month),
    queryFn: () => getMonthlyAttendanceReport(month),
    enabled: enabled && Boolean(month),
  });

export const useCheckIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkIn,
    onSuccess: () => invalidateAttendance(queryClient),
  });
};

export const useCheckOut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkOut,
    onSuccess: () => invalidateAttendance(queryClient),
  });
};

export const useCreateManualAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createManualAttendance,
    onSuccess: () => invalidateAttendance(queryClient),
  });
};

export const useUpdateAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ManualAttendancePayload }) =>
      updateAttendance(id, data),
    onSuccess: () => invalidateAttendance(queryClient),
  });
};

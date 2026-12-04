"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getLeaveCalendarPdf,
  uploadLeaveCalendarPdf,
  deleteLeaveCalendarPdf,
} from "@/services/leaveCalendarPdf.service";
import { calendarKeys } from "./useCalendarData";

export const leaveCalendarPdfKeys = {
  all: ["leaveCalendarPdf"] as const,
  current: (year?: number) =>
    [...leaveCalendarPdfKeys.all, "current", year] as const,
};

export const useLeaveCalendarPdf = (year?: number) => {
  return useQuery({
    queryKey: leaveCalendarPdfKeys.current(year),
    queryFn: () => getLeaveCalendarPdf(year),
  });
};

export const useUploadLeaveCalendarPdf = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, year }: { file: File; year: number }) =>
      uploadLeaveCalendarPdf(file, year),
    onSuccess: (_data, variables) => {
      // Invalidate PDF queries
      queryClient.invalidateQueries({
        queryKey: leaveCalendarPdfKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: leaveCalendarPdfKeys.current(variables.year),
      });
      // Invalidate calendar data queries (holidays + pdf)
      queryClient.invalidateQueries({
        queryKey: calendarKeys.all,
      });
    },
  });
};

export const useDeleteLeaveCalendarPdf = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLeaveCalendarPdf(id),
    onSuccess: () => {
      // Invalidate PDF queries
      queryClient.invalidateQueries({
        queryKey: leaveCalendarPdfKeys.all,
      });
      // Invalidate calendar data queries
      queryClient.invalidateQueries({
        queryKey: calendarKeys.all,
      });
    },
  });
};

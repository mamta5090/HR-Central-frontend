"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCalendarData } from "@/services/calendar.service";

export const calendarKeys = {
  all: ["calendar"] as const,
  data: (year?: number) => [...calendarKeys.all, "data", year] as const,
};

export const useCalendarData = (year?: number) => {
  return useQuery({
    queryKey: calendarKeys.data(year),
    queryFn: () => getCalendarData(year),
  });
};

/**
 * Hook that returns queryClient for manual invalidation after upload/delete.
 */
export const useCalendarQueryClient = () => {
  return useQueryClient();
};

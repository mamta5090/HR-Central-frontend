"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getHolidays,
  getHolidayById,
  createHoliday,
  updateHoliday,
  deleteHoliday,
} from "@/services/holiday.service";

import {
  CreateHolidayPayload,
  UpdateHolidayPayload,
} from "@/types/holiday";

export const holidayKeys = {
  all: ["holidays"] as const,

  list: (year?: number) =>
    [...holidayKeys.all, "list", year] as const,

  detail: (id: string) =>
    [...holidayKeys.all, "detail", id] as const,
};

export const useHolidays = (year?: number) => {
  return useQuery({
    queryKey: holidayKeys.list(year),
    queryFn: () => getHolidays(year),
  });
};

export const useHoliday = (id?: string) => {
  return useQuery({
    queryKey: holidayKeys.detail(id || ""),
    queryFn: () => getHolidayById(id as string),
    enabled: !!id,
  });
};

export const useCreateHoliday = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateHolidayPayload) =>
      createHoliday(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      });
    },
  });
};

export const useUpdateHoliday = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateHolidayPayload;
    }) => updateHoliday(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: holidayKeys.detail(variables.id),
      });
    },
  });
};

export const useDeleteHoliday = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteHoliday(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      });
    },
  });
};

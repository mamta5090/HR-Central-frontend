import { api } from "@/lib/axios";

import {
  Holiday,
  CreateHolidayPayload,
  UpdateHolidayPayload,
} from "@/types/holiday";

type HolidaysResponse = {
  success: boolean;
  message?: string;
  data: Holiday[];
};

type HolidayResponse = {
  success: boolean;
  message?: string;
  data: Holiday;
};

export const getHolidays = async (year?: number): Promise<Holiday[]> => {
  const params = year ? { year } : undefined;
  const response = await api.get<HolidaysResponse>("/holidays", { params });
  return response.data.data || [];
};

export const getHolidayById = async (id: string): Promise<Holiday> => {
  const response = await api.get<HolidayResponse>(`/holidays/${id}`);
  return response.data.data;
};

export const createHoliday = async (
  data: CreateHolidayPayload
): Promise<Holiday> => {
  const response = await api.post<HolidayResponse>("/holidays", data);
  return response.data.data;
};

export const updateHoliday = async (
  id: string,
  data: UpdateHolidayPayload
): Promise<Holiday> => {
  const response = await api.put<HolidayResponse>(`/holidays/${id}`, data);
  return response.data.data;
};

export const deleteHoliday = async (id: string): Promise<Holiday> => {
  const response = await api.delete<HolidayResponse>(`/holidays/${id}`);
  return response.data.data;
};

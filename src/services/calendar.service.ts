import { api } from "@/lib/axios";
import { CalendarData } from "@/types/holiday";

type CalendarApiResponse = {
  success: boolean;
  message?: string;
  data: CalendarData;
};

export const getCalendarData = async (year?: number): Promise<CalendarData> => {
  const params = year ? { year } : undefined;
  const response = await api.get<CalendarApiResponse>("/leave-calendar-pdf", { params });
  return response.data.data;
};

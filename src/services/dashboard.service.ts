import { api } from "@/lib/axios";
import type { DashboardSummary } from "@/types/dashboard";

type DashboardSummaryResponse = {
  success: boolean;
  message?: string;
  data: DashboardSummary;
};

export const getDashboardSummary = async (
  params?: { year?: number; month?: number }
): Promise<DashboardSummary> => {
  const response = await api.get<DashboardSummaryResponse>("/dashboard/summary", {
    params,
  });
  return response.data.data;
};

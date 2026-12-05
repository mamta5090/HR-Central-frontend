"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "@/services/dashboard.service";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: (params?: { year?: number; month?: number }) =>
    [...dashboardKeys.all, "summary", params] as const,
};

export const useDashboardSummary = (
  params?: { year?: number; month?: number },
  enabled = true
) =>
  useQuery({
    queryKey: dashboardKeys.summary(params),
    queryFn: () => getDashboardSummary(params),
    enabled,
    refetchInterval: 60_000,
  });

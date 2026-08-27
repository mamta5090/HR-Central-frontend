"use client";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAllBalances,
} from "@/services/leaveBalance.service";

/* =========================================================
   QUERY KEYS
========================================================= */

export const leaveBalanceKeys = {
  all: ["leaveBalances"] as const,

  list: (year?: number) =>
    [...leaveBalanceKeys.all, "list", year] as const,
};

/* =========================================================
   GET ALL LEAVE BALANCES
========================================================= */

export const useLeaveBalances = (year?: number) => {
  return useQuery({
    queryKey: leaveBalanceKeys.list(year),
    queryFn: () => getAllBalances(year),
  });
};

/* =========================================================
   REFETCH HELPER
========================================================= */

export const useRefetchLeaveBalances = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: leaveBalanceKeys.all,
    });
};

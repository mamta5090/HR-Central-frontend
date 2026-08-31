"use client";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMyBalances,
  getAllBalances,
} from "@/services/leaveBalance.service";

/* =========================================================
   QUERY KEYS
========================================================= */

export const leaveBalanceKeys = {
  all: ["leaveBalances"] as const,

  list: (year?: number) =>
    [...leaveBalanceKeys.all, "list", year] as const,

  my: (year?: number) =>
    [...leaveBalanceKeys.all, "my", year] as const,
};

/* =========================================================
   GET MY LEAVE BALANCES
========================================================= */

export const useMyLeaveBalances = (year?: number) => {
  return useQuery({
    queryKey: leaveBalanceKeys.my(year),
    queryFn: () => getMyBalances(year),
  });
};

/* =========================================================
   GET ALL LEAVE BALANCES (ADMIN)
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

import { api } from "@/lib/axios";

import { LeaveBalance } from "@/types/leave";

/* =====================================================
   RESPONSE TYPES
===================================================== */

type LeaveBalancesResponse = {
  success: boolean;
  message?: string;
  data: LeaveBalance[];
};

/* =====================================================
   GET ALL LEAVE BALANCES
===================================================== */

export const getAllBalances = async (
  year?: number
): Promise<LeaveBalance[]> => {
  const params = year ? { year } : undefined;

  const response = await api.get<LeaveBalancesResponse>(
    "/leave/balances",
    { params }
  );

  return response.data.data || [];
};

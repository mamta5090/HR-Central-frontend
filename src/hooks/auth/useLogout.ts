"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Clears the stored session and sends the user back to the login page.
 *
 * The token and user are kept in localStorage by the login flow, so both
 * entries must be removed. The React Query cache is cleared as well so that
 * data belonging to the signed-out user is not reused by the next session.
 */
export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }

    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);
};

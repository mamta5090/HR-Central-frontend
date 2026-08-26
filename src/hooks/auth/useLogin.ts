"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { getCurrentUser, loginUser } from "@/services/auth.service";
import type {
  LoginPayload,
  LoginResponse,
  LoginUser,
} from "@/types/auth";

type LoginError = {
  success?: boolean;
  message?: string;
};

export const useLogin = () => {
  return useMutation<
    LoginResponse,
    AxiosError<LoginError>,
    LoginPayload
  >({
    mutationFn: loginUser,

    onSuccess: (data) => {
      console.log("Login successful:", data);

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );
    },

    onError: (error) => {
      console.error(
        "Login failed:",
        error.response?.data || error.message
      );
    },
  });
};

export const useCurrentUser = () => {
  return useQuery<
    LoginUser,
    AxiosError<LoginError>
  >({
    queryKey: ["currentUser"],

    queryFn: getCurrentUser,

    enabled:
      typeof window !== "undefined" &&
      !!localStorage.getItem("token"),

    retry: false,

    refetchOnWindowFocus: false,
  });
};

"use client";

import { useMutation } from "@tanstack/react-query";
import { loginUser } from "@/services/auth.service";
import type {
  LoginPayload,
  LoginResponse,
} from "@/types/auth";

export const useLogin = () => {
  return useMutation<LoginResponse, any, LoginPayload>({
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
        error?.response?.data || error
      );
    },
  });
};
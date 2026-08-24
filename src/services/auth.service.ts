import { api } from "@/lib/axios";
import type {
  LoginPayload,
  LoginResponse,
  LoginUser,
} from "@/types/auth";
//import { boolean, success } from "zod";

export const loginUser = async (
  payload: LoginPayload
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    payload
  );

  return response.data;
};

export const getCurrentUser=async():Promise<LoginUser>=>{
  const response=await api.get<{
    success:boolean;
    user:LoginUser;
  }>("/auth/me")
  return response.data.user;
}
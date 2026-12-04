export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginUser = {
  id: string;
  name: string;
  email: string;
  loginId: string;
  role: "ADMIN" | "HR" | "MANAGER" | "EMPLOYEE";
  profileCompleted: boolean;
  passwordSet: boolean;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  token: string;
  user: LoginUser;
};
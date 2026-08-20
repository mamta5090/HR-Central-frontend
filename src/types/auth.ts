export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginUser = {
  id: string | number;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  profileCompleted: boolean;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  token: string;
  user: LoginUser;
};
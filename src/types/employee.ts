export interface Employee {
  id: string;

  name: string;
  email: string;
  loginId: string;

  phone?: string | null;

  department?: {
    id: string;
    name: string;
  } | null;

  designation?: {
    id: string;
    name: string;
  } | null;

  departmentId?: string | null;
  designationId?: string | null;

  joiningDate?: string | null;
  location?: string | null;
  employmentType?: string | null;

  passwordSet: boolean;
  profileCompleted: boolean;

  status: boolean;
  role: "ADMIN" | "EMPLOYEE";

  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeePayload {
  name: string;
  email: string;
  loginId?: string;

  phone?: string | null;
  departmentId?: string | null;
  designationId?: string | null;

  joiningDate?: string | null;
  location?: string | null;
  employmentType?: string | null;
}

export interface UpdateEmployeePayload {
  name?: string;
  email?: string;
  phone?: string | null;
  departmentId?: string | null;
  designationId?: string | null;
  joiningDate?: string | null;
  location?: string | null;
  employmentType?: string | null;
  status?: boolean;
}
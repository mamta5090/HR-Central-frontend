export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";

export type EmploymentStatus =
  | "ACTIVE"
  | "PROBATION"
  | "RESIGNED"
  | "TERMINATED"
  | "INACTIVE";

export type EmployeeRole = "EMPLOYEE" | "MANAGER";

export interface EmployeeDocument {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  loginId: string;
  role: EmployeeRole;
  phone: string | null;
  departmentId: string | null;
  designationId: string | null;
  joiningDate: string | null;
  location: string | null;
  employmentType: EmploymentType | null;
  employmentStatus: EmploymentStatus;
  passwordSet: boolean;
  profileCompleted: boolean;
  status: boolean;
  profilePictureUrl: string | null;
  resignationDate: string | null;
  exitDate: string | null;
  managerId: string | null;
  department: { id: string; name: string } | null;
  designation: { id: string; name: string } | null;
  manager: { id: string; name: string; loginId: string } | null;
  documents: EmployeeDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmploymentStatus | "";
  employmentType?: EmploymentType | "";
  departmentId?: string;
}

export interface EmployeeListResult {
  employees: Employee[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateEmployeePayload {
  name: string;
  email: string;
  role?: EmployeeRole;
  phone?: string | null;
  departmentId?: string | null;
  designationId?: string | null;
  joiningDate?: string | null;
  location?: string | null;
  employmentType?: EmploymentType | null;
  employmentStatus?: EmploymentStatus;
  managerId?: string | null;
}

export interface UpdateEmployeePayload {
  name?: string;
  email?: string;
  role?: EmployeeRole;
  phone?: string | null;
  departmentId?: string | null;
  designationId?: string | null;
  joiningDate?: string | null;
  location?: string | null;
  employmentType?: EmploymentType | null;
  employmentStatus?: EmploymentStatus;
  resignationDate?: string | null;
  exitDate?: string | null;
  managerId?: string | null;
  status?: boolean;
}

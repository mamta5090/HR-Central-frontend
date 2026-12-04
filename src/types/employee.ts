export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
export type EmploymentStatus =
  | "ACTIVE"
  | "PROBATION"
  | "RESIGNED"
  | "TERMINATED"
  | "INACTIVE";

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
  phone?: string | null;
  department?: { id: string; name: string } | null;
  designation?: { id: string; name: string } | null;
  manager?: { id: string; name: string; loginId: string } | null;
  documents?: EmployeeDocument[];
  departmentId?: string | null;
  designationId?: string | null;
  managerId?: string | null;
  joiningDate?: string | null;
  location?: string | null;
  employmentType?: EmploymentType | null;
  employmentStatus: EmploymentStatus;
  profilePictureUrl?: string | null;
  resignationDate?: string | null;
  exitDate?: string | null;
  passwordSet: boolean;
  profileCompleted: boolean;
  status: boolean;
  role: "EMPLOYEE" | "MANAGER";
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmploymentStatus | "";
  departmentId?: string;
  employmentType?: EmploymentType | "";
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
  phone?: string | null;
  departmentId?: string | null;
  designationId?: string | null;
  joiningDate?: string | null;
  location?: string | null;
  employmentType?: EmploymentType | null;
  employmentStatus?: EmploymentStatus;
  managerId?: string | null;
  role?: "EMPLOYEE" | "MANAGER";
}

export interface UpdateEmployeePayload extends Partial<CreateEmployeePayload> {
  resignationDate?: string | null;
  exitDate?: string | null;
  status?: boolean;
}

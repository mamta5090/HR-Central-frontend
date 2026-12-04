import type { DepartmentStatus } from "./department";

export type DesignationStatus = DepartmentStatus;

export type Department = {
  id: string;
  name: string;
  status?: boolean;
};

export type Designation = {
  id: string;
  name: string;
  description: string | null;
  departmentId: string | null;
  department?: Department | null;
  status: boolean;
  _count?: { users: number };
  employeeCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type DesignationListParams = {
  search?: string;
  status?: DesignationStatus | "";
  departmentId?: string;
};

export type CreateDesignationPayload = {
  name: string;
  description?: string | null;
  departmentId?: string | null;
  status?: boolean;
};

export type UpdateDesignationPayload = Partial<CreateDesignationPayload>;

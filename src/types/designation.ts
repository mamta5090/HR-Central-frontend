export type Department = {
  id: string;
  name: string;
};

export type Designation = {
  id: string;
  name: string;
  description: string | null;
  departmentId: string | null;
  department?: Department | null;
  employeeCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateDesignationPayload = {
  name: string;
  description?: string | null;
  departmentId?: string | null;
};

export type UpdateDesignationPayload = {
  name: string;
  description?: string | null;
  departmentId?: string | null;
};
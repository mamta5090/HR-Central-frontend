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
  createdAt: string;
  updatedAt: string;
};

export type CreateDesignationPayload = {
  name: string;
  description?: string;
  departmentId?: string;
};

export type UpdateDesignationPayload = {
  name: string;
  description?: string;
  departmentId?: string;
};
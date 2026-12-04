export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export interface DepartmentHead {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  status: boolean;
  headId: string | null;
  head: DepartmentHead | null;
  _count?: { users: number };
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentListParams {
  search?: string;
  status?: DepartmentStatus | "";
}

export interface CreateDepartmentPayload {
  name: string;
  description?: string | null;
  headId?: string | null;
  status?: boolean;
}

export type UpdateDepartmentPayload = Partial<CreateDepartmentPayload>;

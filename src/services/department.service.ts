import { api } from "@/lib/axios";
import type {
  CreateDepartmentPayload,
  Department,
  DepartmentListParams,
  UpdateDepartmentPayload,
} from "@/types/department";

interface DepartmentResponse {
  success: boolean;
  message?: string;
  department: Department;
}

interface DepartmentsResponse {
  success: boolean;
  message?: string;
  departments: Department[];
}

export const getDepartments = async (
  params: DepartmentListParams = {}
): Promise<Department[]> => {
  const response = await api.get<DepartmentsResponse>("/departments", { params });
  return response.data.departments;
};

export const getDepartmentById = async (id: string): Promise<Department> => {
  const response = await api.get<DepartmentResponse>(
    `/departments/get-department/${id}`
  );
  return response.data.department;
};

export const createDepartment = async (
  data: CreateDepartmentPayload
): Promise<Department> => {
  const response = await api.post<DepartmentResponse>("/departments", data);
  return response.data.department;
};

export const updateDepartment = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateDepartmentPayload;
}): Promise<Department> => {
  const response = await api.put<DepartmentResponse>(`/departments/${id}`, data);
  return response.data.department;
};

export const deleteDepartment = async (id: string): Promise<Department> => {
  const response = await api.delete<DepartmentResponse>(`/departments/${id}`);
  return response.data.department;
};

import { api } from "@/lib/axios";

import type {
  Department,
  CreateDepartmentPayload,
  UpdateDepartmentPayload,
} from "@/types/department";


export const getDepartments = async (): Promise<
  Department[]
> => {
  const response = await api.get<{
    success: boolean;
    message?: string;
    departments: Department[];
  }>("/departments");

  return response.data.departments || [];
};


export const getDepartmentById = async (
  id: number
): Promise<Department> => {
  const response = await api.get(
    `/departments/get-department/${id}`
  );

  return response.data;
};


export const createDepartment = async (
  data: CreateDepartmentPayload
): Promise<Department> => {
  const response = await api.post(
    "/departments",
    data
  );

  return response.data;
};


export const updateDepartment = async ({
  id,
  data,
}: {
  id: number;
  data: UpdateDepartmentPayload;
}): Promise<Department> => {
  const response = await api.put(
    `/departments/${id}`,
    data
  );

  return response.data;
};


export const deleteDepartment = async (
  id: number
) => {
  const response = await api.delete(
    `/departments/${id}`
  );

  return response.data;
};
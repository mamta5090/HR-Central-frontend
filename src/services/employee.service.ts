import { api } from "@/lib/axios";

import type {
  Employee,
  EmployeeFilters,
  EmployeeListResult,
  CreateEmployeePayload,
  EmployeeDocument,
  EmployeeListParams,
  EmployeeListResult,
  UpdateEmployeePayload,
} from "@/types/employee";

/* =========================================================
   RESPONSE TYPES
========================================================= */

interface EmployeesResponse extends EmployeeListResult {
  success: boolean;
  message?: string;
}

interface EmployeeResponse {
  success: boolean;
  message?: string;
  employee: Employee;
}

/* =========================================================
   GET ALL EMPLOYEES
========================================================= */

export const getEmployees = async (
  params: EmployeeListParams = {}
): Promise<EmployeeListResult> => {
  const response = await api.get<EmployeesResponse>(
    "/employees",
    { params }
  );

  return {
    employees: response.data.employees,
    pagination: response.data.pagination,
  };
};

/* =========================================================
   GET EMPLOYEE BY ID
========================================================= */

export const getEmployeeById = async (
  id: string
): Promise<Employee> => {
  const response = await api.get<EmployeeResponse>(
    `/employees/${id}`
  );

  return response.data.employee;
};

/* =========================================================
   CREATE EMPLOYEE
========================================================= */

export const createEmployee = async (
  data: CreateEmployeePayload
): Promise<Employee> => {
  const response = await api.post<EmployeeResponse>(
    "/employees",
    data
  );

  return response.data.employee;
};

/* =========================================================
   UPDATE EMPLOYEE
========================================================= */

export const updateEmployee = async (
  id: string,
  data: UpdateEmployeePayload
): Promise<Employee> => {
  const response = await api.put<EmployeeResponse>(
    `/employees/${id}`,
    data
  );

  return response.data.employee;
};

/* =========================================================
   DELETE EMPLOYEE
========================================================= */

export const deleteEmployee = async (
  id: string
): Promise<void> => {
  await api.delete(`/employees/${id}`);
};

export const getMyEmployeeProfile = async (): Promise<Employee> => {
  const response = await api.get<EmployeeResponse>("/employees/me");
  return response.data.employee;
};

export const updateMyEmployeeProfile = async (
  data: Pick<UpdateEmployeePayload, "name" | "phone" | "location">
): Promise<Employee> => {
  const response = await api.put<EmployeeResponse>("/employees/me", data);
  return response.data.employee;
};

export const uploadEmployeeProfilePicture = async (
  id: string,
  file: File
): Promise<Employee> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<EmployeeResponse>(
    `/employees/${id}/profile-picture`,
    formData
  );
  return response.data.employee;
};

export const uploadEmployeeDocument = async (
  id: string,
  file: File
): Promise<EmployeeDocument> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<{ success: boolean; document: EmployeeDocument }>(
    `/employees/${id}/documents`,
    formData
  );
  return response.data.document;
};

export const deleteEmployeeDocument = async (
  documentId: string
): Promise<void> => {
  await api.delete(`/employees/documents/${documentId}`);
};
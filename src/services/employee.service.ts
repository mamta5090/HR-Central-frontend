import { api } from "@/lib/axios";

import type {
  Employee,
  CreateEmployeePayload,
  UpdateEmployeePayload,
} from "@/types/employee";

/* =========================================================
   RESPONSE TYPES
========================================================= */

interface EmployeesResponse {
  success: boolean;
  message?: string;
  employees: Employee[];
}

interface EmployeeResponse {
  success: boolean;
  message?: string;
  employee: Employee;
}

/* =========================================================
   GET ALL EMPLOYEES
========================================================= */

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get<EmployeesResponse>(
    "/employees"
  );

  return response.data.employees || [];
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
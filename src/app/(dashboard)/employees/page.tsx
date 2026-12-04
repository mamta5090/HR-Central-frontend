"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDeleteEmployee, useEmployees } from "@/hooks/useEmployees";
import { useStoredRole } from "@/hooks/useStoredRole";
import { useDepartments } from "@/hooks/useDesignations";
import type { EmploymentStatus, EmploymentType } from "@/types/employee";

const statuses: EmploymentStatus[] = [
  "ACTIVE",
  "PROBATION",
  "RESIGNED",
  "TERMINATED",
  "INACTIVE",
];
const employmentTypes: EmploymentType[] = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERN",
];

export default function EmployeesPage() {
  const role = useStoredRole();
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState<EmploymentStatus | "">("");
  const [employmentType, setEmploymentType] = useState<EmploymentType | "">("");
  const [departmentId, setDepartmentId] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data: departments = [] } = useDepartments();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchTerm(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError, error } = useEmployees({
    page,
    limit,
    search: searchTerm,
    status,
    employmentType,
    departmentId,
  });
  const deleteEmployee = useDeleteEmployee();
  const canManage = role === "ADMIN" || role === "HR";
  const employees = data?.employees ?? [];
  const pagination = data?.pagination;

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Deactivate ${name}? They will no longer be able to sign in.`)) {
      deleteEmployee.mutate(id);
    }
  };

  return (
    <main className="space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Employees</h1>
          <p className="mt-1 text-sm text-gray-500">
            Search employee records and review team details.
          </p>
        </div>
        {canManage && (
          <Link
            href="/admin/employees/add"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add employee
          </Link>
        )}
      </header>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_180px_180px_180px]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or employee ID"
            aria-label="Search employees"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as EmploymentStatus | "");
              setPage(1);
            }}
            aria-label="Filter by employment status"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>{value.replace("_", " ")}</option>
            ))}
          </select>
          <select
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={String(department.id)}>{department.name}</option>
            ))}
          </select>
          <select
            value={employmentType}
            onChange={(event) => {
              setEmploymentType(event.target.value as EmploymentType | "");
              setPage(1);
            }}
            aria-label="Filter by employment type"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All employment types</option>
            {employmentTypes.map((value) => (
              <option key={value} value={value}>{value.replace("_", " ")}</option>
            ))}
          </select>
        </div>
      </section>

      {isError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error instanceof Error ? error.message : "Unable to load employees."}
        </p>
      )}
      {deleteEmployee.isError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to deactivate this employee. Please try again.
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <p className="px-5 py-12 text-center text-sm text-gray-500">Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-gray-500">No employees found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Employee</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">Designation</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="px-5 py-4">
                      <Link href={`/employees/${employee.id}`} className="font-medium text-gray-900 hover:text-blue-600">
                        {employee.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-gray-500">{employee.loginId} · {employee.email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{employee.department?.name || "—"}</td>
                    <td className="px-5 py-4 text-gray-600">{employee.designation?.name || "—"}</td>
                    <td className="px-5 py-4 text-gray-600">{employee.employmentType?.replace("_", " ") || "—"}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700">
                        {employee.employmentStatus.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/employees/${employee.id}`} className="font-medium text-blue-600 hover:text-blue-800">
                          View{canManage ? " / Edit" : ""}
                        </Link>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleDelete(employee.id, employee.name)}
                            disabled={deleteEmployee.isPending || !employee.status}
                            className="font-medium text-red-600 hover:text-red-800 disabled:opacity-40"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pagination && pagination.totalPages > 1 && (
          <footer className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-600">
            <span>{pagination.total} employees · Page {pagination.page} of {pagination.totalPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded border border-gray-200 px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                disabled={page >= pagination.totalPages}
                className="rounded border border-gray-200 px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </section>
    </main>
  );
}

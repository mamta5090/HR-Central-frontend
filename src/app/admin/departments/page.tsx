"use client";

import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import { useDeleteDepartment, useDepartments } from "@/hooks/useDepartments";
import type { DepartmentStatus } from "@/types/department";

const errorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";

export default function DepartmentsPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DepartmentStatus | "">("");
  const [actionError, setActionError] = useState("");
  const { data: departments = [], isLoading, isError, error } = useDepartments({
    search: search.trim(),
    status,
  });
  const deleteDepartment = useDeleteDepartment();

  const handleDeactivate = async (id: string, name: string) => {
    if (!window.confirm(`Deactivate ${name}? Employees will keep their existing department history.`)) return;
    setActionError("");
    try {
      await deleteDepartment.mutateAsync(id);
    } catch (requestError) {
      setActionError(errorMessage(requestError));
    }
  };

  if (!mounted || userLoading) return <p className="p-6 text-sm text-gray-500">Loading account...</p>;
  if (!currentUser) {
    return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Sign in to view departments.</p>;
  }

  return (
    <main className="space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Departments</h1>
          <p className="mt-1 text-sm text-gray-500">View departments, their heads, and employee counts.</p>
        </div>
        {canManage && (
          <Link href="/admin/departments/add" className="rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-700">
            Add department
          </Link>
        )}
      </header>

      <section className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-[minmax(220px,1fr)_200px]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search departments..."
          aria-label="Search departments"
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
        />
        {canManage && (
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as DepartmentStatus | "")}
            aria-label="Filter by department status"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        )}
      </section>

      {actionError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading departments...</p>
        ) : isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">
            {error instanceof Error ? error.message : "Could not load departments."}
          </p>
        ) : departments.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">No departments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Department head</th>
                  <th className="px-5 py-3">Employees</th>
                  <th className="px-5 py-3">Status</th>
                  {canManage && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{department.name}</p>
                      <p className="mt-0.5 max-w-lg truncate text-xs text-gray-500">{department.description || "No description"}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{department.head?.name || "—"}</td>
                    <td className="px-5 py-4 text-gray-600">{department._count?.users ?? 0}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${department.status ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {department.status ? "Active" : "Inactive"}
                      </span>
                    </td>
                    {canManage && (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <Link href={`/admin/departments/${department.id}/employees`} className="font-medium text-gray-600 hover:text-gray-900">
                            View employees
                          </Link>
                          <Link href={`/admin/departments/${department.id}/edit`} className="font-medium text-blue-600 hover:text-blue-700">
                            Edit
                          </Link>
                          {department.status && (
                            <button
                              type="button"
                              onClick={() => void handleDeactivate(department.id, department.name)}
                              disabled={deleteDepartment.isPending}
                              className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

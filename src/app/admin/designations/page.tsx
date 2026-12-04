"use client";

import { useState } from "react";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import { useDepartments } from "@/hooks/useDepartments";
import {
  useCreateDesignation,
  useDeleteDesignation,
  useDesignations,
  useUpdateDesignation,
} from "@/hooks/useDesignations";
import type {
  Designation,
  DesignationStatus,
} from "@/types/designation";

type FormData = {
  name: string;
  description: string;
  departmentId: string;
  status: boolean;
};

const emptyForm: FormData = {
  name: "",
  description: "",
  departmentId: "",
  status: true,
};

const getErrorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";

export default function DesignationsPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [statusFilter, setStatusFilter] = useState<DesignationStatus | "">("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Designation | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const { data: designations = [], isLoading, isError } = useDesignations({
    search: search.trim(),
    departmentId,
    status: statusFilter,
  });
  const { data: departments = [], isLoading: departmentsLoading } = useDepartments();
  const createDesignation = useCreateDesignation();
  const updateDesignation = useUpdateDesignation();
  const deleteDesignation = useDeleteDesignation();
  const isSaving = createDesignation.isPending || updateDesignation.isPending;

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (designation: Designation) => {
    setEditing(designation);
    setForm({
      name: designation.name,
      description: designation.description ?? "",
      departmentId: designation.departmentId ?? "",
      status: designation.status,
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    setError("");
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      departmentId: form.departmentId || null,
      status: form.status,
    };
    try {
      if (editing) {
        await updateDesignation.mutateAsync({ id: editing.id, data: payload });
      } else {
        await createDesignation.mutateAsync(payload);
      }
      closeForm();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const deactivate = async (designation: Designation) => {
    if (!window.confirm(`Deactivate ${designation.name}? Existing employee records will be preserved.`)) return;
    setActionError("");
    try {
      await deleteDesignation.mutateAsync(designation.id);
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    }
  };

  if (!mounted || userLoading) return <p className="p-6 text-sm text-gray-500">Loading account...</p>;
  if (!currentUser) return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Sign in to view designations.</p>;

  const activeEmployeeTotal = designations.reduce(
    (total, designation) => total + (designation._count?.users ?? designation.employeeCount ?? 0),
    0
  );

  return (
    <main className="space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Designations</h1>
          <p className="mt-1 text-sm text-gray-500">Manage job titles and their department assignments.</p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Add designation
          </button>
        )}
      </header>

      <section className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_220px_180px]">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search designation..." aria-label="Search designations" className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
        <select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} aria-label="Filter by department" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
          <option value="">All departments</option>
          {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
        </select>
        {canManage && (
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as DesignationStatus | "")} aria-label="Filter by designation status" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        )}
      </section>

      {actionError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading || departmentsLoading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading designations...</p>
        ) : isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load designations.</p>
        ) : designations.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">No designations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-5 py-3">Designation</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Employees</th>
                  <th className="px-5 py-3">Status</th>
                  {canManage && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {designations.map((designation) => (
                  <tr key={designation.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{designation.name}</p>
                      <p className="mt-0.5 max-w-sm truncate text-xs text-gray-500">{designation.description || "No description"}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{designation.department?.name || "All departments"}</td>
                    <td className="px-5 py-4 text-gray-600">{designation._count?.users ?? designation.employeeCount ?? 0}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${designation.status ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {designation.status ? "Active" : "Inactive"}
                      </span>
                    </td>
                    {canManage && (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <button type="button" onClick={() => openEdit(designation)} className="font-medium text-blue-600 hover:text-blue-700">Edit</button>
                          {designation.status && (
                            <button type="button" onClick={() => void deactivate(designation)} disabled={deleteDesignation.isPending} className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50">
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-gray-100 bg-gray-50">
                <tr><td colSpan={canManage ? 5 : 4} className="px-5 py-3 text-xs text-gray-500">Employees in the filtered designations: {activeEmployeeTotal}</td></tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? "Edit designation" : "Add designation"}</h2>
            </div>
            <form onSubmit={submit} className="space-y-4 p-5">
              <label className="block text-sm font-medium text-gray-700">
                Designation name *
                <input required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Department
                <select value={form.departmentId} onChange={(event) => setForm((current) => ({ ...current, departmentId: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm">
                  <option value="">All departments</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id} disabled={!department.status}>
                      {department.name}{department.status ? "" : " (inactive)"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Description
                <textarea maxLength={500} rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Status
                <select value={form.status ? "ACTIVE" : "INACTIVE"} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value === "ACTIVE" }))} className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>
              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button type="button" onClick={closeForm} disabled={isSaving} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700">Cancel</button>
                <button type="submit" disabled={isSaving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {isSaving ? "Saving..." : editing ? "Save changes" : "Create designation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

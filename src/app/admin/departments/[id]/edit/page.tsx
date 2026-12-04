"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import { useDepartment, useUpdateDepartment } from "@/hooks/useDepartments";
import { useEmployees } from "@/hooks/useEmployees";
import type { Department, UpdateDepartmentPayload } from "@/types/department";

const fieldClass = "mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

function EditDepartmentForm({ department }: { department: Department }) {
  const router = useRouter();
  const { data: employeesData } = useEmployees({ page: 1, limit: 100 });
  const updateDepartment = useUpdateDepartment();
  const [form, setForm] = useState<UpdateDepartmentPayload>({
    name: department.name,
    description: department.description ?? "",
    headId: department.headId ?? "",
    status: department.status,
  });
  const [error, setError] = useState("");

  const updateForm = <K extends keyof UpdateDepartmentPayload>(
    key: K,
    value: UpdateDepartmentPayload[K]
  ) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await updateDepartment.mutateAsync({
        id: department.id,
        data: {
          ...form,
          name: form.name?.trim(),
          description: form.description?.trim() || null,
          headId: form.headId || null,
        },
      });
      router.push("/admin/departments");
    } catch (requestError) {
      setError(
        axios.isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message || requestError.message
          : requestError instanceof Error ? requestError.message : "Could not update department."
      );
    }
  };

  const heads = (employeesData?.employees ?? []).filter((employee) => employee.status);

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
      <label className="block text-sm font-medium text-gray-700">
        Department name *
        <input required minLength={2} maxLength={100} value={form.name ?? ""} onChange={(event) => updateForm("name", event.target.value)} className={fieldClass} />
      </label>
      <label className="block text-sm font-medium text-gray-700">
        Description
        <textarea maxLength={500} rows={4} value={form.description ?? ""} onChange={(event) => updateForm("description", event.target.value)} className={fieldClass} />
      </label>
      <label className="block text-sm font-medium text-gray-700">
        Department head
        <select value={form.headId ?? ""} onChange={(event) => updateForm("headId", event.target.value)} className={fieldClass}>
          <option value="">Not assigned</option>
          {heads.map((employee) => (
            <option key={employee.id} value={employee.id}>{employee.name} ({employee.loginId})</option>
          ))}
          {department.head && !heads.some((employee) => employee.id === department.headId) && (
            <option value={department.head.id}>{department.head.name} (inactive)</option>
          )}
        </select>
      </label>
      <label className="block text-sm font-medium text-gray-700">
        Status
        <select value={form.status ? "ACTIVE" : "INACTIVE"} onChange={(event) => updateForm("status", event.target.value === "ACTIVE")} className={fieldClass}>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </label>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
        <Link href="/admin/departments" className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700">Cancel</Link>
        <button type="submit" disabled={updateDepartment.isPending} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {updateDepartment.isPending ? "Saving..." : "Save department"}
        </button>
      </div>
    </form>
  );
}

export default function EditDepartmentPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const { data: department, isLoading, isError, error } = useDepartment(id, canManage);

  if (!mounted || userLoading || (canManage && isLoading)) {
    return <p className="p-6 text-sm text-gray-500">Loading department...</p>;
  }
  if (!canManage) {
    return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Only Admin and HR users can edit departments.</p>;
  }
  if (isError || !department) {
    return <p role="alert" className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error instanceof Error ? error.message : "Department not found."}</p>;
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-5 sm:p-7 lg:p-8">
      <header>
        <Link href="/admin/departments" className="text-sm font-medium text-blue-600 hover:text-blue-700">← Departments</Link>
        <h1 className="mt-3 text-2xl font-semibold text-gray-900">Edit department</h1>
      </header>
      <EditDepartmentForm department={department} />
    </main>
  );
}

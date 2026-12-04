"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useDepartments } from "@/hooks/useDepartments";
import { useDesignations } from "@/hooks/useDesignations";
import { useCreateEmployee, useEmployees } from "@/hooks/useEmployees";
import type {
  CreateEmployeePayload,
  EmployeeRole,
  EmploymentStatus,
  EmploymentType,
} from "@/types/employee";

const employmentTypes: EmploymentType[] = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERN",
];

const employmentStatuses: EmploymentStatus[] = [
  "ACTIVE",
  "PROBATION",
  "RESIGNED",
  "TERMINATED",
  "INACTIVE",
];

const formatLabel = (value: string) =>
  value.toLowerCase().replaceAll("_", " ");

const inputClass =
  "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function AddEmployeePage() {
  const router = useRouter();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const { data: departments = [], isLoading: departmentsLoading } = useDepartments({ status: "ACTIVE" });
  const { data: designations = [], isLoading: designationsLoading } = useDesignations({ status: "ACTIVE" });
  const { data: employeesData } = useEmployees(
    { page: 1, limit: 100 },
    canManage
  );
  const createEmployee = useCreateEmployee();
  const managers = (employeesData?.employees ?? []).filter(
    (employee) => employee.role === "MANAGER" && employee.status
  );

  const [form, setForm] = useState<CreateEmployeePayload>({
    name: "",
    email: "",
    role: "EMPLOYEE",
    phone: "",
    departmentId: "",
    designationId: "",
    joiningDate: "",
    location: "",
    employmentType: "FULL_TIME",
    employmentStatus: "ACTIVE",
    managerId: "",
  });
  const [error, setError] = useState("");

  const updateForm = <K extends keyof CreateEmployeePayload>(
    key: K,
    value: CreateEmployeePayload[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      const employee = await createEmployee.mutateAsync({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone?.trim() || null,
        departmentId: form.departmentId || null,
        designationId: form.designationId || null,
        joiningDate: form.joiningDate || null,
        location: form.location?.trim() || null,
        managerId: form.managerId || null,
      });
      router.push(`/employees/${employee.id}`);
    } catch (requestError) {
      const message = axios.isAxiosError<{ message?: string }>(requestError)
        ? requestError.response?.data?.message || requestError.message
        : requestError instanceof Error
          ? requestError.message
          : "Could not create employee.";
      setError(message);
    }
  };

  if (userLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading account...</p>;
  }

  if (!canManage) {
    return (
      <div className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Only Admin and HR users can add employees.{" "}
        <Link href="/employees" className="font-semibold underline">
          Return to directory
        </Link>
      </div>
    );
  }

  const availableDesignations = designations.filter(
    (designation) =>
      !form.departmentId ||
      !designation.departmentId ||
      designation.departmentId === form.departmentId
  );

  return (
    <main className="mx-auto max-w-5xl space-y-5 p-5 sm:p-7 lg:p-8">
      <header>
        <Link href="/employees" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          ← Employee directory
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-gray-900">Add employee</h1>
        <p className="mt-1 text-sm text-gray-500">
          Employee ID is generated automatically and sent to the employee by email.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
        <section>
          <h2 className="text-base font-semibold text-gray-900">Personal details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">
              Full name *
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                className={inputClass}
                autoComplete="name"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Email *
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) => updateForm("email", event.target.value)}
                className={inputClass}
                autoComplete="email"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Phone
              <input
                type="tel"
                value={form.phone ?? ""}
                onChange={(event) => updateForm("phone", event.target.value)}
                className={inputClass}
                autoComplete="tel"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Location
              <input
                value={form.location ?? ""}
                onChange={(event) => updateForm("location", event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        </section>

        <section className="border-t border-gray-100 pt-6">
          <h2 className="text-base font-semibold text-gray-900">Employment details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-gray-700">
              Employee role
              <select
                value={form.role}
                onChange={(event) => updateForm("role", event.target.value as EmployeeRole)}
                className={inputClass}
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Employment type
              <select
                value={form.employmentType ?? "FULL_TIME"}
                onChange={(event) => updateForm("employmentType", event.target.value as EmploymentType)}
                className={inputClass}
              >
                {employmentTypes.map((type) => (
                  <option key={type} value={type}>{formatLabel(type)}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Employment status
              <select
                value={form.employmentStatus ?? "ACTIVE"}
                onChange={(event) => updateForm("employmentStatus", event.target.value as EmploymentStatus)}
                className={inputClass}
              >
                {employmentStatuses.map((status) => (
                  <option key={status} value={status}>{formatLabel(status)}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Joining date
              <input
                type="date"
                value={form.joiningDate ?? ""}
                onChange={(event) => updateForm("joiningDate", event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Department
              <select
                value={form.departmentId ?? ""}
                onChange={(event) => {
                  updateForm("departmentId", event.target.value);
                  updateForm("designationId", "");
                }}
                disabled={departmentsLoading}
                className={inputClass}
              >
                <option value="">{departmentsLoading ? "Loading..." : "Select department"}</option>
                {departments.map((department) => (
                  <option key={department.id} value={String(department.id)}>{department.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Designation
              <select
                value={form.designationId ?? ""}
                onChange={(event) => updateForm("designationId", event.target.value)}
                disabled={designationsLoading}
                className={inputClass}
              >
                <option value="">{designationsLoading ? "Loading..." : "Select designation"}</option>
                {availableDesignations.map((designation) => (
                  <option key={designation.id} value={designation.id}>{designation.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700 sm:col-span-2 lg:col-span-1">
              Reporting manager
              <select
                value={form.managerId ?? ""}
                onChange={(event) => updateForm("managerId", event.target.value)}
                className={inputClass}
              >
                <option value="">No manager assigned</option>
                {managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.name} ({manager.loginId})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/employees"
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createEmployee.isPending}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createEmployee.isPending ? "Creating..." : "Create employee"}
          </button>
        </div>
      </form>
    </main>
  );
}

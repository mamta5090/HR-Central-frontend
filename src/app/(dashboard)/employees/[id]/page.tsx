"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useDepartments, useDesignations } from "@/hooks/useDesignations";
import {
  useDeleteEmployee,
  useEmployee,
  useEmployees,
  useUpdateEmployee,
  employeeKeys,
} from "@/hooks/useEmployees";
import { useStoredRole } from "@/hooks/useStoredRole";
import type { EmploymentStatus, EmploymentType, UpdateEmployeePayload } from "@/types/employee";

const statusOptions: EmploymentStatus[] = ["ACTIVE", "PROBATION", "RESIGNED", "TERMINATED", "INACTIVE"];
const typeOptions: EmploymentType[] = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"];

const dateValue = (value?: string | null) => value ? value.slice(0, 10) : "";

const assetUrl = (url: string) => {
  if (/^https?:\/\//i.test(url)) return url;
  const origin = (api.defaults.baseURL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
  return `${origin}${url.startsWith("/") ? "" : "/"}${url}`;
};

export default function EmployeeDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id;
  const role = useStoredRole();
  const { data: employee, isLoading, isError, error } = useEmployee(id);
  const { data: departments = [] } = useDepartments();
  const { data: designations = [] } = useDesignations();
  const { data: employeeData } = useEmployees(
    { page: 1, limit: 100 },
    role === "ADMIN" || role === "HR" || role === "MANAGER"
  );
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    departmentId: "",
    designationId: "",
    managerId: "",
    joiningDate: "",
    employmentType: "" as EmploymentType | "",
    employmentStatus: "ACTIVE" as EmploymentStatus,
    resignationDate: "",
    exitDate: "",
  });

  const startEditing = () => {
    if (!employee) return;
    setForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || "",
      location: employee.location || "",
      departmentId: employee.departmentId || "",
      designationId: employee.designationId || "",
      managerId: employee.managerId || "",
      joiningDate: dateValue(employee.joiningDate),
      employmentType: employee.employmentType || "",
      employmentStatus: employee.employmentStatus,
      resignationDate: dateValue(employee.resignationDate),
      exitDate: dateValue(employee.exitDate),
    });
    setEditing(true);
  };

  const canManage = role === "ADMIN" || role === "HR";
  const canUpload = canManage || (role === "EMPLOYEE" && employee?.id === id);
  const managers = useMemo(
    () => employeeData?.employees.filter((item) => item.role === "MANAGER" && item.status) ?? [],
    [employeeData]
  );
  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setMessage("");
    const data: UpdateEmployeePayload = {
      name: form.name,
      email: form.email,
      phone: form.phone || null,
      location: form.location || null,
      departmentId: form.departmentId || null,
      designationId: form.designationId || null,
      managerId: form.managerId || null,
      joiningDate: form.joiningDate || null,
      employmentType: form.employmentType || null,
      employmentStatus: form.employmentStatus,
      resignationDate: form.resignationDate || null,
      exitDate: form.exitDate || null,
    };
    try {
      await updateEmployee.mutateAsync({ id, data });
      setEditing(false);
      setMessage("Employee information saved.");
    } catch (saveError) {
      setErrorMessage(
        (saveError as { response?: { data?: { message?: string } } }).response?.data?.message ||
          "Unable to save employee information."
      );
    }
  };

  const uploadFile = async (event: React.ChangeEvent<HTMLInputElement>, kind: "profile-picture" | "documents") => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMessage("");
    setMessage("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      await api.post(`/employees/${id}/${kind}`, formData);
      setMessage(kind === "profile-picture" ? "Profile picture uploaded." : "Document uploaded.");
      await queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) });
    } catch (uploadError) {
      setErrorMessage(
        (uploadError as { response?: { data?: { message?: string } } }).response?.data?.message ||
          "File upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const removeDocument = async (documentId: string) => {
    if (!window.confirm("Delete this employee document?")) return;
    try {
      await api.delete(`/employees/documents/${documentId}`);
      await queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) });
    } catch (deleteError) {
      setErrorMessage(
        (deleteError as { response?: { data?: { message?: string } } }).response?.data?.message ||
          "Unable to delete document."
      );
    }
  };

  const deactivate = async () => {
    if (!employee || !window.confirm(`Deactivate ${employee.name}?`)) return;
    try {
      await deleteEmployee.mutateAsync(employee.id);
      router.push("/employees");
    } catch {
      setErrorMessage("Unable to deactivate this employee.");
    }
  };

  if (isLoading) return <p className="min-h-screen bg-slate-50/50 p-8 text-sm text-gray-500">Loading employee...</p>;
  if (isError || !employee) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-8">
        <p role="alert" className="text-sm text-red-700">
          {error instanceof Error ? error.message : "Employee could not be found."}
        </p>
        <Link href="/employees" className="mt-4 inline-block text-sm text-blue-600">Back to employees</Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-slate-50/50 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-5 p-5 sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/employees" className="text-sm text-blue-600 hover:text-blue-800">← Employees</Link>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">Employee profile</h1>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button type="button" onClick={() => editing ? setEditing(false) : startEditing()} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50">
              {editing ? "Cancel edit" : "Edit employee"}
            </button>
            <button type="button" onClick={deactivate} disabled={!employee.status || deleteEmployee.isPending} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-40">
              Deactivate
            </button>
          </div>
        )}
      </div>

      {message && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}
      {errorMessage && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}

      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        {employee.profilePictureUrl ? (
          <img src={assetUrl(employee.profilePictureUrl)} alt="" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-2xl font-semibold text-blue-700">
            {employee.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-gray-900">{employee.name}</h2>
          <p className="mt-1 text-sm text-gray-500">{employee.loginId} · {employee.email}</p>
          {(employee.department?.name || employee.designation?.name) && (
            <p className="mt-1 text-sm text-gray-500">
              {[employee.department?.name, employee.designation?.name].filter(Boolean).join(" · ")}
            </p>
          )}
          <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            {employee.role === "MANAGER" ? "Manager" : "Employee"}
          </span>
        </div>
        {canUpload && (
          <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            {uploading ? "Uploading..." : "Change photo"}
            <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(event) => void uploadFile(event, "profile-picture")} disabled={uploading} />
          </label>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {editing && canManage ? (
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required />
            <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} required />
            <Field label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
            <Field label="Location" value={form.location} onChange={(value) => setForm({ ...form, location: value })} />
            <Select label="Department" value={form.departmentId} onChange={(value) => setForm({ ...form, departmentId: value })} options={departments.map((item) => [String(item.id), item.name] as [string, string])} />
            <Select label="Designation" value={form.designationId} onChange={(value) => setForm({ ...form, designationId: value })} options={designations.map((item) => [item.id, item.name] as [string, string])} />
            <Select label="Reporting manager" value={form.managerId} onChange={(value) => setForm({ ...form, managerId: value })} options={managers.map((item) => [item.id, `${item.name} (${item.loginId})`] as [string, string])} />
            <Select label="Employment type" value={form.employmentType} onChange={(value) => setForm({ ...form, employmentType: value as EmploymentType })} options={typeOptions.map((item) => [item, item.replace("_", " ")])} />
            <Select label="Employment status" value={form.employmentStatus} onChange={(value) => setForm({ ...form, employmentStatus: value as EmploymentStatus })} options={statusOptions.map((item) => [item, item.replace("_", " ")])} />
            <Field label="Joining date" type="date" value={form.joiningDate} onChange={(value) => setForm({ ...form, joiningDate: value })} />
            <Field label="Resignation date" type="date" value={form.resignationDate} onChange={(value) => setForm({ ...form, resignationDate: value })} />
            <Field label="Exit date" type="date" value={form.exitDate} onChange={(value) => setForm({ ...form, exitDate: value })} />
            <div className="flex items-end sm:col-span-2">
              <button type="submit" disabled={updateEmployee.isPending} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                {updateEmployee.isPending ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <Detail label="Email" value={employee.email} />
            <Detail label="Phone" value={employee.phone} />
            <Detail label="Department" value={employee.department?.name} />
            <Detail label="Designation" value={employee.designation?.name} />
            <Detail label="Reporting manager" value={employee.manager?.name} />
            <Detail label="Location" value={employee.location} />
            <Detail label="Employment type" value={employee.employmentType?.replace("_", " ")} />
            <Detail label="Employment status" value={employee.employmentStatus.replace("_", " ")} />
            <Detail label="Joining date" value={dateValue(employee.joiningDate)} />
            <Detail label="Resignation date" value={dateValue(employee.resignationDate)} />
            <Detail label="Exit date" value={dateValue(employee.exitDate)} />
            <Detail label="Account access" value={employee.status ? "Enabled" : "Disabled"} />
          </dl>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Documents</h2>
            <p className="mt-1 text-sm text-gray-500">PDF, Office documents, text files, PNG and JPG (up to 10 MB).</p>
          </div>
          {canUpload && (
            <label className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50">
              {uploading ? "Uploading..." : "Upload document"}
              <input type="file" className="sr-only" onChange={(event) => void uploadFile(event, "documents")} disabled={uploading} />
            </label>
          )}
        </div>
        {employee.documents?.length ? (
          <ul className="mt-4 divide-y divide-gray-100">
            {employee.documents.map((document) => (
              <li key={document.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <a href={assetUrl(document.url)} target="_blank" rel="noreferrer" className="text-sm font-medium text-blue-600 hover:underline">
                  {document.name}
                </a>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{new Date(document.createdAt).toLocaleDateString()}</span>
                  {canManage && <button type="button" onClick={() => void removeDocument(document.id)} className="text-red-600 hover:underline">Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-sm text-gray-500">No documents uploaded.</p>}
      </section>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-blue-500"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal">
        <option value="">Not assigned</option>
        {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select>
    </label>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-slate-800">{value}</dd>
    </div>
  );
}

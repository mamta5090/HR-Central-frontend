"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useDepartments } from "@/hooks/useDepartments";
import { useDesignations } from "@/hooks/useDesignations";
import {
  useDeleteEmployee,
  useDeleteEmployeeDocument,
  useEmployee,
  useUpdateEmployee,
  useEmployees,
  useUploadEmployeeDocument,
  useUploadEmployeeProfilePicture,
} from "@/hooks/useEmployees";
import type {
  EmploymentStatus,
  EmploymentType,
  UpdateEmployeePayload,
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
const fieldClass =
  "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50";

const formatLabel = (value: string) =>
  value.toLowerCase().replaceAll("_", " ");

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString() : "—";

const toDateInput = (value: string | null) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";

const getErrorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";

export default function EmployeeDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const canAccess = Boolean(
    canManage ||
      currentUser?.role === "MANAGER" ||
      (currentUser?.role === "EMPLOYEE" && currentUser.id === id)
  );
  const {
    data: employee,
    isLoading: employeeLoading,
    isError,
    error: employeeError,
  } = useEmployee(id, canAccess);
  const { data: departments = [] } = useDepartments();
  const { data: designations = [] } = useDesignations();
  const { data: employeesData } = useEmployees(
    { page: 1, limit: 100 },
    canManage
  );
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();
  const uploadPicture = useUploadEmployeeProfilePicture();
  const uploadDocument = useUploadEmployeeDocument();
  const deleteDocument = useDeleteEmployeeDocument();

  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateEmployeePayload>({});
  const [actionError, setActionError] = useState("");

  const canUpload = canManage || currentUser?.id === id;
  const updateField = <K extends keyof UpdateEmployeePayload>(
    key: K,
    value: UpdateEmployeePayload[K]
  ) => setEditData((current) => ({ ...current, [key]: value }));

  const beginEditing = () => {
    if (!employee) return;
    setEditData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      location: employee.location,
      departmentId: employee.departmentId,
      designationId: employee.designationId,
      joiningDate: toDateInput(employee.joiningDate),
      employmentType: employee.employmentType,
      employmentStatus: employee.employmentStatus,
      resignationDate: toDateInput(employee.resignationDate),
      exitDate: toDateInput(employee.exitDate),
      managerId: employee.managerId,
      status: employee.status,
    });
    setActionError("");
    setEditing(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!employee) return;
    setActionError("");
    try {
      await updateEmployee.mutateAsync({ id: employee.id, data: editData });
      setEditing(false);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleDeactivate = async () => {
    if (!employee || !window.confirm(`Deactivate ${employee.name}?`)) return;
    setActionError("");
    try {
      await deleteEmployee.mutateAsync(employee.id);
      router.push("/employees");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    kind: "picture" | "document"
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !employee) return;
    setActionError("");
    try {
      if (kind === "picture") {
        await uploadPicture.mutateAsync({ id: employee.id, file });
      } else {
        await uploadDocument.mutateAsync({ id: employee.id, file });
      }
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleDeleteDocument = async (documentId: string, name: string) => {
    if (!window.confirm(`Delete document "${name}"?`)) return;
    setActionError("");
    try {
      await deleteDocument.mutateAsync(documentId);
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  if (userLoading || (canAccess && employeeLoading)) {
    return <p className="p-6 text-sm text-gray-500">Loading employee details...</p>;
  }

  if (!currentUser) {
    return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Sign in to view employee details.</p>;
  }

  if (!canAccess) {
    return <p className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">You do not have permission to view this employee.</p>;
  }

  if (isError || !employee) {
    return (
      <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {employeeError instanceof Error ? employeeError.message : "Employee could not be loaded."}
      </div>
    );
  }

  const availableDesignations = designations.filter(
    (designation) =>
      !editData.departmentId ||
      !designation.departmentId ||
      designation.departmentId === editData.departmentId
  );

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/employees" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            ← Employee directory
          </Link>
          <h1 className="mt-3 text-2xl font-semibold text-gray-900">Employee details</h1>
        </div>
        {canManage && !editing && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={beginEditing}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit employee
            </button>
            <button
              type="button"
              onClick={handleDeactivate}
              disabled={deleteEmployee.isPending || !employee.status}
              className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {deleteEmployee.isPending ? "Deactivating..." : "Deactivate"}
            </button>
          </div>
        )}
      </header>

      {actionError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-xl font-semibold text-blue-700">
          {employee.profilePictureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={employee.profilePictureUrl} alt={`${employee.name} profile`} className="h-full w-full object-cover" />
          ) : (
            employee.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-gray-900">{employee.name}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {employee.designation?.name || "No designation"} · {employee.department?.name || "No department"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Employee ID: {employee.loginId} · {employee.email}
          </p>
        </div>
        {canUpload && (
          <label className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">
            {uploadPicture.isPending ? "Uploading..." : "Upload photo"}
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              disabled={uploadPicture.isPending}
              onChange={(event) => void handleUpload(event, "picture")}
            />
          </label>
        )}
      </section>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Personal information</h2>
            {editing && (
              <span className="text-xs text-gray-500">Editing is available to Admin and HR.</span>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-gray-700">
              Full name
              <input
                required
                value={editing ? editData.name ?? "" : employee.name}
                onChange={(event) => updateField("name", event.target.value)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Email
              <input
                required
                type="email"
                value={editing ? editData.email ?? "" : employee.email}
                onChange={(event) => updateField("email", event.target.value)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Phone
              <input
                type="tel"
                value={editing ? editData.phone ?? "" : employee.phone ?? ""}
                onChange={(event) => updateField("phone", event.target.value)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Location
              <input
                value={editing ? editData.location ?? "" : employee.location ?? ""}
                onChange={(event) => updateField("location", event.target.value)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <div className="text-sm font-medium text-gray-700">
              Account
              <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-2.5 text-sm font-normal text-gray-700">
                {employee.status ? "Active" : "Inactive"} · {employee.role.toLowerCase()}
              </p>
            </div>
            <div className="text-sm font-medium text-gray-700">
              Profile setup
              <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-2.5 text-sm font-normal text-gray-700">
                {employee.profileCompleted ? "Complete" : "Incomplete"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-base font-semibold text-gray-900">Employment information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-gray-700">
              Department
              <select
                value={editing ? editData.departmentId ?? "" : employee.departmentId ?? ""}
                onChange={(event) => {
                  updateField("departmentId", event.target.value || null);
                  updateField("designationId", null);
                }}
                disabled={!editing}
                className={fieldClass}
              >
                <option value="">No department</option>
                {departments.map((department) => (
                  <option
                    key={department.id}
                    value={String(department.id)}
                    disabled={!department.status && editData.departmentId !== department.id}
                  >
                    {department.name}{department.status ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Designation
              <select
                value={editing ? editData.designationId ?? "" : employee.designationId ?? ""}
                onChange={(event) => updateField("designationId", event.target.value || null)}
                disabled={!editing}
                className={fieldClass}
              >
                <option value="">No designation</option>
                {availableDesignations.map((designation) => (
                  <option
                    key={designation.id}
                    value={designation.id}
                    disabled={!designation.status && editData.designationId !== designation.id}
                  >
                    {designation.name}{designation.status ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Reporting manager
              {editing ? (
                <select
                  value={editData.managerId ?? ""}
                  onChange={(event) => updateField("managerId", event.target.value || null)}
                  className={fieldClass}
                >
                  <option value="">No manager</option>
                  {(employeesData?.employees ?? [])
                    .filter((manager) => manager.role === "MANAGER" && manager.id !== employee.id)
                    .map((manager) => (
                      <option key={manager.id} value={manager.id}>{manager.name} ({manager.loginId})</option>
                    ))}
                </select>
              ) : (
                <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-2.5 text-sm font-normal text-gray-700">
                  {employee.manager?.name || "—"}
                </p>
              )}
            </label>
            <label className="text-sm font-medium text-gray-700">
              Joining date
              <input
                type={editing ? "date" : "text"}
                value={editing ? toDateInput(editData.joiningDate ?? null) : formatDate(employee.joiningDate)}
                onChange={(event) => updateField("joiningDate", event.target.value || null)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Employment type
              <select
                value={editing ? editData.employmentType ?? "" : employee.employmentType ?? ""}
                onChange={(event) => updateField("employmentType", event.target.value as EmploymentType)}
                disabled={!editing}
                className={fieldClass}
              >
                <option value="">Not specified</option>
                {employmentTypes.map((type) => (
                  <option key={type} value={type}>{formatLabel(type)}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Employment status
              <select
                value={editing ? editData.employmentStatus ?? "ACTIVE" : employee.employmentStatus}
                onChange={(event) => updateField("employmentStatus", event.target.value as EmploymentStatus)}
                disabled={!editing}
                className={fieldClass}
              >
                {employmentStatuses.map((status) => (
                  <option key={status} value={status}>{formatLabel(status)}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700">
              Resignation date
              <input
                type={editing ? "date" : "text"}
                value={editing ? toDateInput(editData.resignationDate ?? null) : formatDate(employee.resignationDate)}
                onChange={(event) => updateField("resignationDate", event.target.value || null)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Exit date
              <input
                type={editing ? "date" : "text"}
                value={editing ? toDateInput(editData.exitDate ?? null) : formatDate(employee.exitDate)}
                onChange={(event) => updateField("exitDate", event.target.value || null)}
                disabled={!editing}
                className={fieldClass}
              />
            </label>
          </div>
        </section>

        {canManage && editing && (
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateEmployee.isPending}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {updateEmployee.isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </form>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Documents</h2>
            <p className="mt-1 text-sm text-gray-500">Upload employee documents (maximum file size 10 MB).</p>
          </div>
          {canUpload && (
            <label className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-700">
              {uploadDocument.isPending ? "Uploading..." : "Upload document"}
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
                className="sr-only"
                disabled={uploadDocument.isPending}
                onChange={(event) => void handleUpload(event, "document")}
              />
            </label>
          )}
        </div>
        {employee.documents.length === 0 ? (
          <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">No documents uploaded.</p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100">
            {employee.documents.map((document) => (
              <li key={document.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-sm font-medium text-blue-600 hover:underline"
                  >
                    {document.name}
                  </a>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {(document.size / 1024).toFixed(0)} KB · {formatDate(document.createdAt)}
                  </p>
                </div>
                {canUpload && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteDocument(document.id, document.name)}
                    disabled={deleteDocument.isPending}
                    className="shrink-0 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

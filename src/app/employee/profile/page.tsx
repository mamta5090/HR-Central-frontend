"use client";

import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import {
  useDeleteEmployeeDocument,
  useMyEmployeeProfile,
  useUpdateMyEmployeeProfile,
  useUploadEmployeeDocument,
  useUploadEmployeeProfilePicture,
} from "@/hooks/useEmployees";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50";

const getErrorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";

export default function EmployeeProfilePage() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const employeeRole =
    currentUser?.role === "EMPLOYEE" || currentUser?.role === "MANAGER";
  const {
    data: employee,
    isLoading: profileLoading,
    isError,
    error,
  } = useMyEmployeeProfile(employeeRole);
  const updateProfile = useUpdateMyEmployeeProfile();
  const uploadPicture = useUploadEmployeeProfilePicture();
  const uploadDocument = useUploadEmployeeDocument();
  const deleteDocument = useDeleteEmployeeDocument();

  const [draft, setDraft] = useState<{
    name: string;
    phone: string;
    location: string;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    setActionError("");
    setMessage("");
    try {
      await updateProfile.mutateAsync({
        name: draft.name.trim(),
        phone: draft.phone.trim() || null,
        location: draft.location.trim() || null,
      });
      setEditing(false);
      setMessage("Profile updated.");
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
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
    setMessage("");
    try {
      if (kind === "picture") {
        await uploadPicture.mutateAsync({ id: employee.id, file });
      } else {
        await uploadDocument.mutateAsync({ id: employee.id, file });
      }
      setMessage(kind === "picture" ? "Profile photo uploaded." : "Document uploaded.");
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    }
  };

  const handleDeleteDocument = async (documentId: string, documentName: string) => {
    if (!window.confirm(`Delete "${documentName}"?`)) return;
    setActionError("");
    setMessage("");
    try {
      await deleteDocument.mutateAsync(documentId);
      setMessage("Document deleted.");
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    }
  };

  if (userLoading || (employeeRole && profileLoading)) {
    return <p className="p-6 text-sm text-gray-500">Loading your profile...</p>;
  }

  if (!currentUser) {
    return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Sign in to view your profile.</p>;
  }

  if (!employeeRole) {
    return (
      <div className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        This profile page is for employee and manager accounts.{" "}
        <Link href="/admin" className="font-semibold underline">Go to dashboard</Link>
      </div>
    );
  }

  if (isError || !employee) {
    return (
      <p role="alert" className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error instanceof Error ? error.message : "Could not load your profile."}
      </p>
    );
  }

  const initials = employee.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (currentUserLoading) {
    return <p className="p-8 text-sm text-gray-500">Loading your employee profile...</p>;
  }
  if (currentUserError || !currentUser) {
    return <p role="alert" className="p-8 text-sm text-red-700">Unable to load your employee profile.</p>;
  }

  return (
    <main className="mx-auto max-w-5xl space-y-5 p-5 sm:p-7 lg:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">My profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review your employee information and update permitted details.
        </p>
      </header>

      {actionError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-xl font-semibold text-blue-700">
          {employee.profilePictureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={employee.profilePictureUrl} alt="Your profile" className="h-full w-full object-cover" />
          ) : initials}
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
        <label className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">
          {uploadPicture.isPending ? "Uploading..." : "Change photo"}
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            disabled={uploadPicture.isPending}
            onChange={(event) => void handleUpload(event, "picture")}
          />
        </label>
      </section>

      <form onSubmit={handleSave} className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900">Contact information</h2>
          {!editing && (
            <button
              type="button"
                onClick={() => {
                  setDraft({
                    name: employee.name,
                    phone: employee.phone ?? "",
                    location: employee.location ?? "",
                  });
                  setEditing(true);
                }}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit permitted details
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-gray-700">
            Full name
            <input
              required
              minLength={2}
              maxLength={100}
              value={draft?.name ?? employee.name}
              onChange={(event) =>
                setDraft((current) => ({
                  name: event.target.value,
                  phone: current?.phone ?? employee.phone ?? "",
                  location: current?.location ?? employee.location ?? "",
                }))
              }
              disabled={!editing}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Email
            <input value={employee.email} disabled className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Phone
            <input
              type="tel"
              value={draft?.phone ?? employee.phone ?? ""}
              onChange={(event) =>
                setDraft((current) => ({
                  name: current?.name ?? employee.name,
                  phone: event.target.value,
                  location: current?.location ?? employee.location ?? "",
                }))
              }
              disabled={!editing}
              className={fieldClass}
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Location
            <input
              value={draft?.location ?? employee.location ?? ""}
              onChange={(event) =>
                setDraft((current) => ({
                  name: current?.name ?? employee.name,
                  phone: current?.phone ?? employee.phone ?? "",
                  location: event.target.value,
                }))
              }
              disabled={!editing}
              className={fieldClass}
            />
          </label>
        </div>
        {editing && (
          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setEditing(false);
              }}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {updateProfile.isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </form>

      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-gray-900">Employment information</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          <div><dt className="text-xs text-gray-500">Department</dt><dd className="mt-1 text-sm text-gray-900">{employee.department?.name || "—"}</dd></div>
          <div><dt className="text-xs text-gray-500">Designation</dt><dd className="mt-1 text-sm text-gray-900">{employee.designation?.name || "—"}</dd></div>
          <div><dt className="text-xs text-gray-500">Reporting manager</dt><dd className="mt-1 text-sm text-gray-900">{employee.manager?.name || "—"}</dd></div>
          <div><dt className="text-xs text-gray-500">Joining date</dt><dd className="mt-1 text-sm text-gray-900">{employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString() : "—"}</dd></div>
          <div><dt className="text-xs text-gray-500">Employment type</dt><dd className="mt-1 text-sm capitalize text-gray-900">{employee.employmentType?.toLowerCase().replaceAll("_", " ") || "—"}</dd></div>
          <div><dt className="text-xs text-gray-500">Employment status</dt><dd className="mt-1 text-sm capitalize text-gray-900">{employee.employmentStatus.toLowerCase()}</dd></div>
          <div><dt className="text-xs text-gray-500">Account status</dt><dd className="mt-1 text-sm text-gray-900">{employee.status ? "Active" : "Inactive"}</dd></div>
        </dl>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">My documents</h2>
            <p className="mt-1 text-sm text-gray-500">PDF, Office files, text files, PNG or JPG up to 10 MB.</p>
          </div>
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
        </div>
        {employee.documents.length === 0 ? (
          <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">No documents uploaded.</p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100">
            {employee.documents.map((document) => (
              <li key={document.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <a href={document.url} target="_blank" rel="noreferrer" className="truncate text-sm font-medium text-blue-600 hover:underline">
                    {document.name}
                  </a>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {(document.size / 1024).toFixed(0)} KB · {new Date(document.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteDocument(document.id, document.name)}
                  disabled={deleteDocument.isPending}
                  className="shrink-0 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

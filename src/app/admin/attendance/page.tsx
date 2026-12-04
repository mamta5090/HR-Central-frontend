"use client";

import { useState } from "react";
import axios from "axios";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import {
  useAttendanceRecords,
  useCreateManualAttendance,
  useMonthlyAttendanceReport,
  useUpdateAttendance,
} from "@/hooks/useAttendance";
import { useEmployees } from "@/hooks/useEmployees";
import { useDepartments } from "@/hooks/useDepartments";
import type {
  AttendanceListParams,
  AttendanceRecord,
  AttendanceStatus,
  ManualAttendancePayload,
} from "@/types/attendance";

type ReportMode = "daily" | "monthly";
type AttendanceForm = {
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: AttendanceStatus;
  notes: string;
};

const statuses: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "HALF_DAY",
  "LATE",
  "ON_LEAVE",
];

const statusLabels: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  HALF_DAY: "Half Day",
  LATE: "Late",
  ON_LEAVE: "On Leave",
};

const todayInIndia = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const localMonth = () => todayInIndia().slice(0, 7);

const toTimeInput = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date(value))
    : "";

const toTimestamp = (date: string, time: string) =>
  time ? new Date(`${date}T${time}:00+05:30`).toISOString() : null;

const errorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "The request could not be completed.";

const emptyForm = (): AttendanceForm => ({
  employeeId: "",
  date: todayInIndia(),
  checkIn: "",
  checkOut: "",
  status: "PRESENT",
  notes: "",
});

const formatHours = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours}h ${remainder}m`;
};

export default function AttendanceManagementPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const isManager = currentUser?.role === "MANAGER";
  const [mode, setMode] = useState<ReportMode>("daily");
  const [date, setDate] = useState("");
  const [month, setMonth] = useState("");
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState<AttendanceStatus | "">("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [form, setForm] = useState<AttendanceForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const params: AttendanceListParams = {
    ...(mode === "daily" ? { date: date || undefined } : { month: month || undefined }),
    search: search.trim() || undefined,
    employeeId: canManage ? employeeId || undefined : undefined,
    departmentId: canManage ? departmentId || undefined : undefined,
    status: status || undefined,
    page,
    limit: 25,
  };
  const records = useAttendanceRecords(params, canManage, false);
  const teamRecords = useAttendanceRecords(params, isManager, true);
  const report = useMonthlyAttendanceReport(month, canManage && mode === "monthly");
  const employeeQuery = useEmployees({ page: 1, limit: 100 }, canManage);
  const departmentQuery = useDepartments({});
  const createAttendance = useCreateManualAttendance();
  const updateAttendance = useUpdateAttendance();
  const result = canManage ? records.data : teamRecords.data;
  const isLoading = canManage ? records.isLoading : teamRecords.isLoading;
  const isError = canManage ? records.isError : teamRecords.isError;
  const summary =
    mode === "monthly" && canManage
      ? report.data?.summary ?? result?.summary
      : result?.summary;
  const isSaving = createAttendance.isPending || updateAttendance.isPending;

  const resetFilters = () => setPage(1);

  const openNewRecord = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError("");
    setFormOpen(true);
  };

  const openEditRecord = (record: AttendanceRecord) => {
    setEditing(record);
    setForm({
      employeeId: record.employeeId,
      date: record.attendanceDate,
      checkIn: toTimeInput(record.checkInAt),
      checkOut: toTimeInput(record.checkOutAt),
      status: record.status,
      notes: record.notes || "",
    });
    setFormError("");
    setFormOpen(true);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const payload: ManualAttendancePayload = {
      employeeId: form.employeeId,
      date: form.date,
      checkInAt: toTimestamp(form.date, form.checkIn),
      checkOutAt: toTimestamp(form.date, form.checkOut),
      status: form.status,
      notes: form.notes.trim(),
    };
    try {
      if (editing?.id) {
        await updateAttendance.mutateAsync({ id: editing.id, data: payload });
      } else {
        await createAttendance.mutateAsync(payload);
      }
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  if (!mounted || userLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading attendance...</p>;
  }
  if (!canManage && !isManager) {
    return (
      <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Sign in as Admin, HR, or Manager to view attendance.
      </p>
    );
  }

  return (
    <main className="space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isManager ? "Team Attendance" : "Attendance Management"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isManager
              ? "View attendance for your assigned team."
              : "Review attendance, correct records, and view reports."}
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={openNewRecord}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add attendance
          </button>
        )}
      </header>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("daily");
            resetFilters();
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "daily" ? "bg-blue-600 text-white" : "border border-gray-200 bg-white text-gray-700"
          }`}
        >
          Daily
        </button>
        <button
          type="button"
          onClick={() => {
            setMonth((current) => current || localMonth());
            setMode("monthly");
            resetFilters();
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "monthly" ? "bg-blue-600 text-white" : "border border-gray-200 bg-white text-gray-700"
          }`}
        >
          Monthly
        </button>
      </div>

      <section className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            resetFilters();
          }}
          placeholder="Search employee..."
          aria-label="Search employees"
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        {mode === "daily" ? (
          <input
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              resetFilters();
            }}
            aria-label="Attendance date"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        ) : (
          <input
            type="month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              resetFilters();
            }}
            aria-label="Attendance month"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          />
        )}
        {canManage && (
          <select
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              resetFilters();
            }}
            aria-label="Filter by department"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All departments</option>
            {(departmentQuery.data ?? []).map((department) => (
              <option key={department.id} value={department.id}>{department.name}</option>
            ))}
          </select>
        )}
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as AttendanceStatus | "");
            resetFilters();
          }}
          aria-label="Filter by attendance status"
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item} value={item}>{statusLabels[item]}</option>)}
        </select>
        {canManage && (
          <select
            value={employeeId}
            onChange={(event) => {
              setEmployeeId(event.target.value);
              resetFilters();
            }}
            aria-label="Filter by employee"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">All employees</option>
            {(employeeQuery.data?.employees ?? []).map((employee) => (
              <option key={employee.id} value={employee.id}>{employee.name} ({employee.loginId})</option>
            ))}
          </select>
        )}
      </section>

      {summary && (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          {[
            ["Present", summary.present],
            ["Late", summary.late],
            ["Half Day", summary.halfDay],
            ["Absent", summary.absent],
            ["On Leave", summary.onLeave],
            ["Working Hours", formatHours(summary.workingMinutes)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
            </div>
          ))}
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading attendance records...</p>
        ) : isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load attendance records.</p>
        ) : !result?.items.length ? (
          <p className="p-8 text-center text-sm text-gray-500">No attendance records found for these filters.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs font-medium text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Department</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Check in</th>
                    <th className="px-5 py-3">Check out</th>
                    <th className="px-5 py-3">Working hours</th>
                    <th className="px-5 py-3">Status</th>
                    {canManage && <th className="px-5 py-3 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {result.items.map((record) => (
                    <tr key={record.id ?? `${record.employeeId}-${record.attendanceDate}`}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{record.employee.name}</p>
                        <p className="text-xs text-gray-500">{record.employee.loginId}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{record.employee.department?.name || "—"}</td>
                      <td className="px-5 py-4 text-gray-600">{record.attendanceDate}</td>
                      <td className="px-5 py-4 text-gray-600">{record.checkInAt ? toTimeInput(record.checkInAt) : "—"}</td>
                      <td className="px-5 py-4 text-gray-600">{record.checkOutAt ? toTimeInput(record.checkOutAt) : "—"}</td>
                      <td className="px-5 py-4 text-gray-600">{formatHours(record.workingMinutes)}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {statusLabels[record.status]}
                        </span>
                      </td>
                      {canManage && (
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openEditRecord(record)}
                            className="font-medium text-blue-600 hover:text-blue-700"
                          >
                            {record.isVirtual ? "Record" : "Edit"}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm">
                <span className="text-gray-500">{result.pagination.total} records</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded border border-gray-200 px-3 py-1 disabled:opacity-40">Previous</button>
                  <span className="px-2 py-1">{page} / {result.pagination.totalPages}</span>
                  <button type="button" disabled={page >= result.pagination.totalPages} onClick={() => setPage((value) => value + 1)} className="rounded border border-gray-200 px-3 py-1 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {formOpen && canManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white shadow-xl">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {editing?.id ? "Edit attendance" : "Add attendance"}
              </h2>
            </div>
            <form onSubmit={submit} className="space-y-4 p-5">
              <label className="block text-sm font-medium text-gray-700">
                Employee *
                <select required value={form.employeeId} onChange={(event) => setForm((value) => ({ ...value, employeeId: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5">
                  <option value="">Select employee</option>
                  {(employeeQuery.data?.employees ?? []).map((employee) => (
                    <option key={employee.id} value={employee.id}>{employee.name} ({employee.loginId})</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Attendance date *
                <input required type="date" value={form.date} onChange={(event) => setForm((value) => ({ ...value, date: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-700">
                  Check in
                  <input type="time" value={form.checkIn} onChange={(event) => setForm((value) => ({ ...value, checkIn: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  Check out
                  <input type="time" value={form.checkOut} onChange={(event) => setForm((value) => ({ ...value, checkOut: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
                </label>
              </div>
              <label className="block text-sm font-medium text-gray-700">
                Status *
                <select required value={form.status} onChange={(event) => setForm((value) => ({ ...value, status: event.target.value as AttendanceStatus }))} className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5">
                  {statuses.map((item) => <option key={item} value={item}>{statusLabels[item]}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Notes
                <textarea maxLength={500} rows={2} value={form.notes} onChange={(event) => setForm((value) => ({ ...value, notes: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
              </label>
              {formError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button type="button" disabled={isSaving} onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700">Cancel</button>
                <button type="submit" disabled={isSaving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {isSaving ? "Saving..." : editing?.id ? "Save changes" : "Record attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

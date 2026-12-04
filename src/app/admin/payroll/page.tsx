"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Banknote,
  Download,
  FileClock,
  Pencil,
  Settings2,
  Wallet,
} from "lucide-react";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import {
  useGeneratePayroll,
  useMarkPayrollPaid,
  usePayrollEmployees,
  usePayrollRecords,
  usePayrollReport,
  usePayrollSettings,
  useProcessPayrollRecord,
  useUpdatePayrollRecord,
} from "@/hooks/usePayroll";
import { downloadPayslip } from "@/services/payroll.service";
import type { PayrollRecord, PayrollStatus } from "@/types/payroll";

type PayrollEditForm = {
  basicSalary: string;
  hra: string;
  allowances: string;
  bonus: string;
  pfDeduction: string;
  professionalTax: string;
  otherDeductions: string;
  unpaidLeaveDeduction: string;
  attendanceDeduction: string;
  notes: string;
};

const currentPeriod = () => {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date()).split("-").map(Number);
  return { year, month };
};

const amountValue = (value: string | number) => Number(value);
const monthLabel = (year: number, month: number) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "The payroll action could not be completed.";

const statusClass: Record<PayrollStatus, string> = {
  DRAFT: "bg-amber-50 text-amber-700",
  PROCESSED: "bg-blue-50 text-blue-700",
  PAID: "bg-emerald-50 text-emerald-700",
};

const editFormFromRecord = (record: PayrollRecord): PayrollEditForm => ({
  basicSalary: String(record.basicSalary),
  hra: String(record.hra),
  allowances: String(record.allowances),
  bonus: String(record.bonus),
  pfDeduction: String(record.pfDeduction),
  professionalTax: String(record.professionalTax),
  otherDeductions: String(record.otherDeductions),
  unpaidLeaveDeduction: String(record.unpaidLeaveDeduction),
  attendanceDeduction: String(record.attendanceDeduction),
  notes: record.notes ?? "",
});

export default function PayrollManagementPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const [monthValue, setMonthValue] = useState(() => {
    const period = currentPeriod();
    return `${period.year}-${String(period.month).padStart(2, "0")}`;
  });
  const [status, setStatus] = useState<PayrollStatus | "">("");
  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PayrollRecord | null>(null);
  const [editForm, setEditForm] = useState<PayrollEditForm | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [historyOpen, setHistoryOpen] = useState<string | null>(null);

  const [year, month] = monthValue.split("-").map(Number);
  const filters = {
    year,
    month,
    status: status || undefined,
    employeeId: employeeId || undefined,
    departmentId: departmentId || undefined,
    search: search.trim() || undefined,
  };
  const recordsQuery = usePayrollRecords(filters, canManage);
  const reportQuery = usePayrollReport(year, month, canManage, filters);
  const employeesQuery = usePayrollEmployees(undefined, canManage);
  const settingsQuery = usePayrollSettings(canManage);
  const generate = useGeneratePayroll();
  const editPayroll = useUpdatePayrollRecord();
  const process = useProcessPayrollRecord();
  const markPaid = useMarkPayrollPaid();
  const records = recordsQuery.data ?? [];
  const employees = employeesQuery.data ?? [];
  const departments = [...new Map(
    employees
      .filter((employee) => employee.department)
      .map((employee) => [employee.department!.id, employee.department!.name])
  ).entries()];
  const currency = settingsQuery.data?.currencyCode ?? "INR";
  const money = (value: string | number) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(Number(value));

  const beginEdit = (record: PayrollRecord) => {
    setError("");
    setEditing(record);
    setEditForm(editFormFromRecord(record));
  };

  const submitEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || !editForm) return;
    setError("");
    try {
      await editPayroll.mutateAsync({
        id: editing.id,
        data: {
          basicSalary: Number(editForm.basicSalary),
          hra: Number(editForm.hra),
          allowances: Number(editForm.allowances),
          bonus: Number(editForm.bonus),
          pfDeduction: Number(editForm.pfDeduction),
          professionalTax: Number(editForm.professionalTax),
          otherDeductions: Number(editForm.otherDeductions),
          unpaidLeaveDeduction: Number(editForm.unpaidLeaveDeduction),
          attendanceDeduction: Number(editForm.attendanceDeduction),
          notes: editForm.notes,
        },
      });
      setEditing(null);
      setEditForm(null);
      setNotice("Draft payroll updated.");
    } catch (actionError) {
      setError(errorMessage(actionError));
    }
  };

  const generateMonth = async () => {
    setError("");
    setNotice("");
    try {
      const result = await generate.mutateAsync({ year, month });
      setNotice(
        `Generated ${result.generatedCount} record(s). ${result.existingCount} already existed; ${result.skippedWithoutSalary} employee(s) had no applicable salary or working days.`
      );
    } catch (actionError) {
      setError(errorMessage(actionError));
    }
  };

  const runAction = async (action: () => Promise<unknown>, successMessage: string) => {
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(successMessage);
    } catch (actionError) {
      setError(errorMessage(actionError));
    }
  };

  if (!mounted || userLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading payroll...</p>;
  }
  if (!canManage) {
    return (
      <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Admin or HR access is required to manage payroll.
      </p>
    );
  }

  return (
    <main className="space-y-5 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Payroll management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate monthly payroll, review calculations, and track payment status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/payroll/salaries"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Settings2 size={16} /> Salary setup
          </Link>
          <button
            type="button"
            onClick={generateMonth}
            disabled={generate.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Banknote size={16} /> {generate.isPending ? "Generating..." : `Generate ${monthLabel(year, month)}`}
          </button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard title="Employees" value={reportQuery.data?.employees ?? "—"} icon={<FileClock size={17} />} />
        <SummaryCard title="Gross expense" value={reportQuery.data ? money(reportQuery.data.gross) : "—"} icon={<Wallet size={17} />} />
        <SummaryCard title="Total deductions" value={reportQuery.data ? money(reportQuery.data.deductions) : "—"} icon={<Banknote size={17} />} />
        <SummaryCard title="Paid" value={reportQuery.data ? money(reportQuery.data.paidSalary) : "—"} detail={`${reportQuery.data?.paidEmployees ?? 0} employees`} icon={<Banknote size={17} />} />
        <SummaryCard title="Pending" value={reportQuery.data ? money(reportQuery.data.pendingSalary) : "—"} detail={`${reportQuery.data?.pendingEmployees ?? 0} employees`} icon={<Wallet size={17} />} />
      </section>

      <section className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-5">
        <input
          aria-label="Payroll month"
          type="month"
          value={monthValue}
          onChange={(event) => setMonthValue(event.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        <input
          aria-label="Search payroll employees"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search employee"
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        <select
          aria-label="Filter by employee"
          value={employeeId}
          onChange={(event) => setEmployeeId(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All employees</option>
          {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name} ({employee.loginId})</option>)}
        </select>
        <select
          aria-label="Filter by department"
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All departments</option>
          {departments.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <select
          aria-label="Filter by payroll status"
          value={status}
          onChange={(event) => setStatus(event.target.value as PayrollStatus | "")}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PROCESSED">Processed</option>
          <option value="PAID">Paid</option>
        </select>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {recordsQuery.isLoading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading payroll records...</p>
        ) : recordsQuery.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load payroll records.</p>
        ) : !records.length ? (
          <p className="p-8 text-center text-sm text-gray-500">No payroll records for this month. Assign salaries before generating payroll.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-gray-50 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Deductions</th>
                  <th className="px-4 py-3">Net salary</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((record) => (
                  <tr key={record.id} className="align-top">
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900">{record.employee.name}</p>
                      <p className="text-xs text-gray-500">{record.employee.loginId} · {record.employee.department?.name || "No department"}</p>
                      <button
                        type="button"
                        onClick={() => setHistoryOpen(historyOpen === record.id ? null : record.id)}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline"
                      >
                        <FileClock size={12} /> Payroll history
                      </button>
                      {historyOpen === record.id && (
                        <div className="mt-2 space-y-1">
                          {record.history.map((item) => (
                            <p key={item.id} className="text-[10px] text-gray-500">
                              {item.action} · {item.actor?.name || "System"} · {new Date(item.createdAt).toLocaleString()}
                            </p>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-600">
                      <p>{amountValue(record.attendanceDays)} present · {amountValue(record.paidLeaveDays)} paid leave</p>
                      <p>{amountValue(record.unpaidLeaveDays)} unpaid · {amountValue(record.absentDays)} absent</p>
                      {amountValue(record.unrecordedDays) > 0 && (
                        <p className="mt-1 text-amber-700">{amountValue(record.unrecordedDays)} unrecorded day(s); not deducted</p>
                      )}
                    </td>
                    <td className="px-4 py-4 font-medium text-gray-800">{money(record.grossSalary)}</td>
                    <td className="px-4 py-4 text-gray-600">{money(record.totalDeductions)}</td>
                    <td className="px-4 py-4 font-semibold text-gray-900">{money(record.netSalary)}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[record.status]}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        {record.status === "DRAFT" && (
                          <>
                            <button type="button" onClick={() => beginEdit(record)} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" aria-label={`Edit ${record.employee.name} payroll`}>
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void runAction(() => process.mutateAsync(record.id), "Payroll processed.")}
                              disabled={process.isPending}
                              className="rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                            >
                              Process
                            </button>
                          </>
                        )}
                        {record.status === "PROCESSED" && (
                          <button
                            type="button"
                            onClick={() => void runAction(() => markPaid.mutateAsync(record.id), "Payroll marked as paid.")}
                            disabled={markPaid.isPending}
                            className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                          >
                            Mark paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void downloadPayslip(record.id).catch((downloadError: unknown) => setError(errorMessage(downloadError)))}
                          className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                          aria-label={`Download ${record.employee.name} payslip`}
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={submitEdit} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900">Edit draft payroll</h2>
            <p className="mt-1 text-xs text-gray-500">{editing.employee.name} · {monthLabel(editing.year, editing.month)}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {([
                ["basicSalary", "Basic salary"],
                ["hra", "HRA"],
                ["allowances", "Allowances"],
                ["bonus", "Bonus"],
                ["pfDeduction", "PF deduction"],
                ["professionalTax", "Professional tax"],
                ["otherDeductions", "Other deductions"],
                ["unpaidLeaveDeduction", "Unpaid leave deduction"],
                ["attendanceDeduction", "Attendance deduction"],
              ] as const).map(([field, label]) => (
                <label key={field} className="text-xs font-medium text-gray-700">
                  {label}
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={editForm[field]}
                    onChange={(event) => setEditForm({ ...editForm, [field]: event.target.value })}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </label>
              ))}
            </div>
            <label className="mt-3 block text-xs font-medium text-gray-700">
              Notes
              <textarea value={editForm.notes} onChange={(event) => setEditForm({ ...editForm, notes: event.target.value })} rows={2} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
            </label>
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => { setEditing(null); setEditForm(null); setError(""); }} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700">Cancel</button>
              <button type="submit" disabled={editPayroll.isPending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {editPayroll.isPending ? "Saving..." : "Save draft"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string;
  value: string | number;
  detail?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between text-gray-500">
        <p className="text-xs">{title}</p>
        {icon}
      </div>
      <p className="mt-2 text-lg font-semibold text-gray-900">{value}</p>
      {detail && <p className="mt-1 text-[11px] text-gray-500">{detail}</p>}
    </div>
  );
}

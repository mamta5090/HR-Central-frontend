"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import { useMyPayrollRecords } from "@/hooks/usePayroll";
import { downloadPayslip } from "@/services/payroll.service";
import type { PayrollRecord } from "@/types/payroll";

const monthLabel = (record: PayrollRecord) =>
  new Date(Date.UTC(record.year, record.month - 1, 1)).toLocaleString("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default function EmployeePayslipsPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const allowed = currentUser?.role === "EMPLOYEE";
  const records = useMyPayrollRecords(allowed);
  const [downloadError, setDownloadError] = useState("");

  const money = (value: string | number, currency: string) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(Number(value));

  const handleDownload = async (id: string) => {
    setDownloadError("");
    try {
      await downloadPayslip(id, true);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Could not download payslip.");
    }
  };

  if (!mounted || userLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading payslips...</p>;
  }
  if (!allowed) {
    return <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Employee access is required to view payslips.</p>;
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">My payslips</h1>
        <p className="mt-1 text-sm text-slate-500">Download your processed and paid monthly payslips.</p>
      </header>
      {downloadError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{downloadError}</p>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {records.isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading payslips...</p>
        ) : records.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load payslips.</p>
        ) : !records.data?.length ? (
          <div className="p-10 text-center">
            <FileText size={28} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No payslips available</p>
            <p className="mt-1 text-xs text-slate-500">Processed payslips will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Salary month</th>
                  <th className="px-5 py-3">Gross salary</th>
                  <th className="px-5 py-3">Deductions</th>
                  <th className="px-5 py-3">Net salary</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.data.map((record) => (
                  <tr key={record.id}>
                    <td className="px-5 py-4 font-medium text-slate-800">{monthLabel(record)}</td>
                    <td className="px-5 py-4 text-slate-600">{money(record.grossSalary, record.companySnapshot.currencyCode)}</td>
                    <td className="px-5 py-4 text-slate-600">{money(record.totalDeductions, record.companySnapshot.currencyCode)}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{money(record.netSalary, record.companySnapshot.currencyCode)}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${record.status === "PAID" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button type="button" onClick={() => void handleDownload(record.id)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        <Download size={14} /> Download PDF
                      </button>
                    </td>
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

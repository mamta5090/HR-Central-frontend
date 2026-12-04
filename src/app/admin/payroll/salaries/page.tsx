"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Edit2, Plus, Settings, UserRound } from "lucide-react";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useMounted } from "@/hooks/useMounted";
import {
  useAssignEmployeeSalary,
  useCreateSalaryStructure,
  useEmployeeSalaryHistory,
  usePayrollEmployees,
  usePayrollSettings,
  useSalaryStructures,
  useUpdatePayrollSettings,
  useUpdateSalaryStructure,
} from "@/hooks/usePayroll";
import type {
  LwpDeductionBasis,
  PayrollSettings,
  SalaryAmounts,
  SalaryStructure,
} from "@/types/payroll";

type StructureForm = {
  name: string;
  description: string;
  basicSalary: string;
  hra: string;
  allowances: string;
  monthlyBonus: string;
  otherDeductions: string;
  pfRate: string;
  professionalTax: string;
};

type SettingsForm = {
  companyName: string;
  companyAddress: string;
  taxRegistrationId: string;
  currencyCode: string;
  weeklyOffDays: number[];
  lwpDeductionBasis: LwpDeductionBasis;
};

const emptyStructureForm = (): StructureForm => ({
  name: "",
  description: "",
  basicSalary: "",
  hra: "0",
  allowances: "0",
  monthlyBonus: "0",
  otherDeductions: "0",
  pfRate: "",
  professionalTax: "0",
});

const toStructureForm = (structure: SalaryStructure): StructureForm => ({
  name: structure.name,
  description: structure.description ?? "",
  basicSalary: String(structure.basicSalary),
  hra: String(structure.hra),
  allowances: String(structure.allowances),
  monthlyBonus: String(structure.monthlyBonus),
  otherDeductions: String(structure.otherDeductions),
  pfRate: structure.pfRate === null ? "" : String(structure.pfRate),
  professionalTax: String(structure.professionalTax),
});

const amountFields = [
  ["basicSalary", "Basic salary"],
  ["hra", "HRA"],
  ["allowances", "Allowances"],
  ["monthlyBonus", "Monthly bonus"],
  ["otherDeductions", "Other deductions"],
  ["pfRate", "PF rate (%)"],
  ["professionalTax", "Professional tax"],
] as const;

const weekDays = [
  ["Sunday", 0],
  ["Monday", 1],
  ["Tuesday", 2],
  ["Wednesday", 3],
  ["Thursday", 4],
  ["Friday", 5],
  ["Saturday", 6],
] as const;

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "The request could not be completed.";

const money = (value: string | number, currency = "INR") =>
  new Intl.NumberFormat("en", { style: "currency", currency }).format(Number(value));

const nextEffectiveDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
};

export default function PayrollSalarySetupPage() {
  const mounted = useMounted();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const settingsQuery = usePayrollSettings(canManage);
  const structuresQuery = useSalaryStructures();
  const employeesQuery = usePayrollEmployees(undefined, canManage);
  const updateSettings = useUpdatePayrollSettings();
  const createStructure = useCreateSalaryStructure();
  const updateStructure = useUpdateSalaryStructure();
  const assignSalary = useAssignEmployeeSalary();
  const [settingsDraft, setSettingsDraft] = useState<SettingsForm | null>(null);
  const [structureForm, setStructureForm] = useState<StructureForm>(emptyStructureForm);
  const [editingStructure, setEditingStructure] = useState<SalaryStructure | null>(null);
  const [structureModalOpen, setStructureModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [effectiveFrom, setEffectiveFrom] = useState(nextEffectiveDate);
  const [revisionReason, setRevisionReason] = useState("");
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");

  const settings = settingsQuery.data;
  const settingsForm = settingsDraft ?? (settings ? {
        companyName: settings.companyName,
        companyAddress: settings.companyAddress ?? "",
        taxRegistrationId: settings.taxRegistrationId ?? "",
        currencyCode: settings.currencyCode,
        weeklyOffDays: settings.weeklyOffDays,
        lwpDeductionBasis: settings.lwpDeductionBasis,
      } : null);
  const changeSettingsForm = (form: SettingsForm) => setSettingsDraft(form);

  const historyQuery = useEmployeeSalaryHistory(selectedEmployee ?? undefined);
  const employees = employeesQuery.data ?? [];
  const structures = structuresQuery.data ?? [];

  const resetStructureForm = () => {
    setStructureForm(emptyStructureForm());
    setEditingStructure(null);
    setStructureModalOpen(false);
  };

  const saveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settingsForm) return;
    setPageError("");
    setNotice("");
    try {
      await updateSettings.mutateAsync(settingsForm as Partial<PayrollSettings>);
      setSettingsDraft(null);
      setNotice("Payroll settings saved.");
    } catch (error) {
      setPageError(errorMessage(error));
    }
  };

  const saveStructure = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPageError("");
    setNotice("");
    const amounts = {
      basicSalary: Number(structureForm.basicSalary),
      hra: Number(structureForm.hra),
      allowances: Number(structureForm.allowances),
      monthlyBonus: Number(structureForm.monthlyBonus),
      otherDeductions: Number(structureForm.otherDeductions),
      pfRate: structureForm.pfRate.trim() ? Number(structureForm.pfRate) : null,
      professionalTax: Number(structureForm.professionalTax),
    } satisfies SalaryAmounts;
    try {
      if (editingStructure) {
        await updateStructure.mutateAsync({
          id: editingStructure.id,
          data: {
            ...amounts,
            name: structureForm.name,
            description: structureForm.description,
            isActive: editingStructure.isActive,
          },
        });
        setNotice("Salary structure updated. Existing salary revisions remain unchanged.");
      } else {
        await createStructure.mutateAsync({
          ...amounts,
          name: structureForm.name,
          description: structureForm.description,
        });
        setNotice("Salary structure created.");
      }
      resetStructureForm();
    } catch (error) {
      setPageError(errorMessage(error));
    }
  };

  const openNewStructure = () => {
    setStructureForm(emptyStructureForm());
    setEditingStructure(null);
    setStructureModalOpen(true);
    setPageError("");
  };

  const openEditStructure = (structure: SalaryStructure) => {
    setStructureForm(toStructureForm(structure));
    setEditingStructure(structure);
    setStructureModalOpen(true);
    setPageError("");
  };

  const submitSalaryRevision = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedEmployee) return;
    setPageError("");
    setNotice("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      await assignSalary.mutateAsync({
        employeeId: selectedEmployee,
        data: {
          salaryStructureId: String(formData.get("salaryStructureId")),
          effectiveFrom,
          revisionReason: revisionReason.trim() || undefined,
          basicSalary: Number(formData.get("basicSalary")),
          hra: Number(formData.get("hra")),
          allowances: Number(formData.get("allowances")),
          monthlyBonus: Number(formData.get("monthlyBonus")),
          otherDeductions: Number(formData.get("otherDeductions")),
          pfRate: formData.get("pfRate") ? Number(formData.get("pfRate")) : null,
          professionalTax: Number(formData.get("professionalTax")),
        },
      });
      setNotice("Salary revision assigned.");
      setSelectedEmployee(null);
      setRevisionReason("");
      setEffectiveFrom(nextEffectiveDate());
    } catch (error) {
      setPageError(errorMessage(error));
    }
  };

  if (!mounted || userLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading salary setup...</p>;
  }
  if (!canManage) {
    return <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Admin or HR access is required.</p>;
  }

  return (
    <main className="space-y-6 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/payroll" className="mb-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
            <ArrowLeft size={14} /> Payroll
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">Salary setup</h1>
          <p className="mt-1 text-sm text-gray-500">Manage reusable structures, employee salary revisions, and payroll rules.</p>
        </div>
        <button type="button" onClick={openNewStructure} className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          <Plus size={16} /> Add salary structure
        </button>
      </header>

      {pageError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{pageError}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <form onSubmit={saveSettings} className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <Settings size={17} className="text-blue-600" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Payroll rules & company details</h2>
            <p className="mt-1 text-xs text-gray-500">Rates and working-day rules are configurable; no statutory rates are assumed.</p>
          </div>
        </div>
        {settingsForm && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <TextField label="Company name" value={settingsForm.companyName} onChange={(value) => changeSettingsForm({ ...settingsForm, companyName: value })} required />
              <TextField label="Currency (ISO code)" value={settingsForm.currencyCode} onChange={(value) => changeSettingsForm({ ...settingsForm, currencyCode: value })} required />
              <TextField label="Company address" value={settingsForm.companyAddress} onChange={(value) => changeSettingsForm({ ...settingsForm, companyAddress: value })} />
              <TextField label="Tax registration ID" value={settingsForm.taxRegistrationId} onChange={(value) => changeSettingsForm({ ...settingsForm, taxRegistrationId: value })} />
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <fieldset>
                <legend className="text-xs font-medium text-gray-700">Weekly off days</legend>
                <div className="mt-2 flex flex-wrap gap-3">
                  {weekDays.map(([label, day]) => (
                    <label key={day} className="flex items-center gap-1.5 text-xs text-gray-600">
                      <input
                        type="checkbox"
                        checked={settingsForm.weeklyOffDays.includes(day)}
                        onChange={(event) => changeSettingsForm({
                          ...settingsForm,
                          weeklyOffDays: event.target.checked
                            ? [...settingsForm.weeklyOffDays, day].sort()
                            : settingsForm.weeklyOffDays.filter((item) => item !== day),
                        })}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="text-xs font-medium text-gray-700">
                Unpaid leave/absence deduction basis
                <select
                  value={settingsForm.lwpDeductionBasis}
                  onChange={(event) => changeSettingsForm({ ...settingsForm, lwpDeductionBasis: event.target.value as LwpDeductionBasis })}
                  className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="GROSS">Gross earnings</option>
                  <option value="BASIC">Basic salary</option>
                </select>
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={updateSettings.isPending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {updateSettings.isPending ? "Saving..." : "Save payroll settings"}
              </button>
            </div>
          </>
        )}
      </form>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Salary structures</h2>
          <p className="mt-1 text-xs text-gray-500">PF rate and professional tax are set per structure and can remain unset/zero where not applicable.</p>
        </div>
        {structuresQuery.isLoading ? (
          <p className="p-5 text-sm text-gray-500">Loading structures...</p>
        ) : !structures.length ? (
          <p className="p-5 text-sm text-gray-500">No salary structures created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3">Structure</th>
                  <th className="px-4 py-3">Basic</th>
                  <th className="px-4 py-3">HRA</th>
                  <th className="px-4 py-3">Allowances</th>
                  <th className="px-4 py-3">Bonus</th>
                  <th className="px-4 py-3">PF rate</th>
                  <th className="px-4 py-3">PT</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {structures.map((structure) => (
                  <tr key={structure.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{structure.name}</p>
                      <p className="text-[11px] text-gray-500">{structure._count?.revisions ?? 0} assigned revisions</p>
                    </td>
                    <td className="px-4 py-3">{money(structure.basicSalary, settings?.currencyCode)}</td>
                    <td className="px-4 py-3">{money(structure.hra, settings?.currencyCode)}</td>
                    <td className="px-4 py-3">{money(structure.allowances, settings?.currencyCode)}</td>
                    <td className="px-4 py-3">{money(structure.monthlyBonus, settings?.currencyCode)}</td>
                    <td className="px-4 py-3">{structure.pfRate === null ? "—" : `${structure.pfRate}%`}</td>
                    <td className="px-4 py-3">{money(structure.professionalTax, settings?.currencyCode)}</td>
                    <td className="px-4 py-3">{structure.isActive ? "Active" : "Inactive"}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEditStructure(structure)} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" aria-label={`Edit ${structure.name}`}>
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Employee salary assignments</h2>
          <p className="mt-1 text-xs text-gray-500">Each assignment creates an immutable salary revision; revisions take effect on the first of a month.</p>
        </div>
        {employeesQuery.isLoading ? (
          <p className="p-5 text-sm text-gray-500">Loading employees...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Current structure</th>
                  <th className="px-4 py-3">Monthly gross</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((employee) => {
                  const current = employee.salaryRevisions[0];
                  const gross = current
                    ? Number(current.basicSalary) + Number(current.hra) + Number(current.allowances) + Number(current.monthlyBonus)
                    : null;
                  return (
                    <tr key={employee.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.loginId}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{employee.department?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{current?.salaryStructure.name ?? "Not assigned"}</td>
                      <td className="px-4 py-3 text-gray-700">{gross === null ? "—" : money(gross, settings?.currencyCode)}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => { setSelectedEmployee(employee.id); setPageError(""); }} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
                          <UserRound size={13} /> Assign / history
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {structureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={saveStructure} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900">{editingStructure ? "Edit salary structure" : "Create salary structure"}</h2>
            <p className="mt-1 text-xs text-gray-500">Changes apply only to future employee salary assignments.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextField label="Structure name" value={structureForm.name} onChange={(value) => setStructureForm({ ...structureForm, name: value })} required />
              <TextField label="Description" value={structureForm.description} onChange={(value) => setStructureForm({ ...structureForm, description: value })} />
              {amountFields.map(([field, label]) => (
                <label key={field} className="text-xs font-medium text-gray-700">
                  {label}{field === "pfRate" ? " (optional)" : ""}
                  <input
                    type="number"
                    min="0"
                    step={field === "pfRate" ? "0.0001" : "0.01"}
                    required={field === "basicSalary"}
                    value={structureForm[field]}
                    onChange={(event) => setStructureForm({ ...structureForm, [field]: event.target.value })}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </label>
              ))}
            </div>
            {editingStructure && (
              <label className="mt-4 flex items-center gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={editingStructure.isActive}
                  onChange={(event) => setEditingStructure({ ...editingStructure, isActive: event.target.checked })}
                />
                Active and available for new assignments
              </label>
            )}
            {pageError && <p role="alert" className="mt-3 text-sm text-red-600">{pageError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={resetStructureForm} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700">Cancel</button>
              <button type="submit" disabled={createStructure.isPending || updateStructure.isPending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {createStructure.isPending || updateStructure.isPending ? "Saving..." : "Save structure"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedEmployee && (
        <SalaryRevisionModal
          employee={employees.find((employee) => employee.id === selectedEmployee)?.name ?? "Employee"}
          history={historyQuery.data?.history ?? []}
          structures={structures.filter((structure) => structure.isActive)}
          loadingHistory={historyQuery.isLoading}
          currency={settings?.currencyCode ?? "INR"}
          effectiveFrom={effectiveFrom}
          onEffectiveFrom={setEffectiveFrom}
          revisionReason={revisionReason}
          onRevisionReason={setRevisionReason}
          error={pageError}
          busy={assignSalary.isPending}
          onClose={() => setSelectedEmployee(null)}
          onSubmit={submitSalaryRevision}
        />
      )}
    </main>
  );
}

function TextField({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="text-xs font-medium text-gray-700">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
      />
    </label>
  );
}

function SalaryRevisionModal({
  employee,
  history,
  structures,
  loadingHistory,
  currency,
  effectiveFrom,
  onEffectiveFrom,
  revisionReason,
  onRevisionReason,
  error,
  busy,
  onClose,
  onSubmit,
}: {
  employee: string;
  history: {
    id: string;
    effectiveFrom: string;
    effectiveTo: string | null;
    basicSalary: number | string;
    hra: number | string;
    allowances: number | string;
    monthlyBonus: number | string;
    salaryStructure: { name: string };
    revisionReason: string | null;
  }[];
  structures: SalaryStructure[];
  loadingHistory: boolean;
  currency: string;
  effectiveFrom: string;
  onEffectiveFrom: (value: string) => void;
  revisionReason: string;
  onRevisionReason: (value: string) => void;
  error: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const [selectedStructureId, setSelectedStructureId] = useState(structures[0]?.id ?? "");
  const selectedStructure = structures.find((structure) => structure.id === selectedStructureId);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">Salary history · {employee}</h2>
        <div className="mt-3 rounded-lg bg-gray-50 p-3">
          <h3 className="text-xs font-semibold text-gray-700">Previous revisions</h3>
          {loadingHistory ? (
            <p className="mt-2 text-xs text-gray-500">Loading history...</p>
          ) : !history.length ? (
            <p className="mt-2 text-xs text-gray-500">No salary revisions assigned.</p>
          ) : (
            <div className="mt-2 max-h-36 space-y-2 overflow-auto">
              {history.map((item) => (
                <div key={item.id} className="flex flex-col justify-between gap-1 border-b border-gray-200 pb-2 text-xs sm:flex-row">
                  <span className="font-medium text-gray-700">{item.salaryStructure.name} · {item.effectiveFrom.slice(0, 10)}{item.effectiveTo ? ` to ${item.effectiveTo.slice(0, 10)}` : " onward"}</span>
                  <span className="text-gray-500">{money(Number(item.basicSalary) + Number(item.hra) + Number(item.allowances) + Number(item.monthlyBonus), currency)}</span>
                  {item.revisionReason && <span className="text-gray-500">{item.revisionReason}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <label className="block text-xs font-medium text-gray-700">
            Salary structure
            <select
              name="salaryStructureId"
              required
              disabled={!structures.length}
              value={selectedStructureId}
              onChange={(event) => setSelectedStructureId(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select structure</option>
              {structures.map((structure) => <option key={structure.id} value={structure.id}>{structure.name}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {amountFields.map(([field, label]) => {
              const structureField = field === "pfRate" ? "pfRate" : field;
              const value = selectedStructure
                ? String(selectedStructure[structureField])
                : "";
              return (
                <label key={field} className="text-xs font-medium text-gray-700">
                  {label}{field === "pfRate" ? " (%)" : ""}
                  <input
                    name={field}
                    type="number"
                    min="0"
                    max={field === "pfRate" ? "100" : undefined}
                    step={field === "pfRate" ? "0.0001" : "0.01"}
                    required={field === "basicSalary"}
                    defaultValue={field === "pfRate" && selectedStructure?.pfRate === null ? "" : value}
                    key={`${selectedStructureId}-${field}`}
                    className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  />
                </label>
              );
            })}
          </div>
          <label className="block text-xs font-medium text-gray-700">
            Effective from (first of month)
            <input type="date" required value={effectiveFrom} onChange={(event) => onEffectiveFrom(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs font-medium text-gray-700">
            Revision reason
            <input value={revisionReason} onChange={(event) => onRevisionReason(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700">Close</button>
            <button type="submit" disabled={busy || !structures.length} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? "Assigning..." : "Assign revision"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

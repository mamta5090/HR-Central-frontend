"use client";

import { useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  X,
  Settings2,
  Trash2,
  Power,
  PowerOff,
  RefreshCw,
  FileText,
  CircleCheck,
  Users,
} from "lucide-react";

const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  const e = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return e?.response?.data?.message || e?.message || fallback;
};

import {
  useLeavePolicies,
  useCreateLeavePolicy,
  useUpdateLeavePolicy,
  useToggleLeavePolicy,
  useSavePolicyRule,
  useRemovePolicyRule,
  useInitializeBalances,
  useAssignPolicy,
  usePolicyAssignmentCandidates,
} from "@/hooks/useLeavePolicies";

import { useActiveLeaveTypes } from "@/hooks/useLeaveTypes";

import {
  LeavePolicy,
  CreatePolicyPayload,
  CreatePolicyRulePayload,
  AccrualType,
  LeavePolicyAssignmentType,
} from "@/types/leave";

const ACCRUAL_TYPES: AccrualType[] = [
  "YEARLY",
  "MONTHLY",
  "QUARTERLY",
  "NONE",
];

type PolicyForm = {
  name: string;
  description: string;
  year: string;
};

type RuleForm = {
  leaveTypeId: string;
  allocation: string;
  accrualType: AccrualType;
  carryForward: boolean;
  maxCarryForward: string;
  encashmentAllowed: boolean;
  allowNegativeBalance: boolean;
};

const EMPTY_RULE: RuleForm = {
  leaveTypeId: "",
  allocation: "",
  accrualType: "YEARLY",
  carryForward: false,
  maxCarryForward: "",
  encashmentAllowed: false,
  allowNegativeBalance: false,
};

export default function LeavePoliciesPage() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<LeavePolicy | null>(null);
  const [policyForm, setPolicyForm] = useState<PolicyForm>({
    name: "",
    description: "",
    year: String(new Date().getFullYear()),
  });
  const [policyError, setPolicyError] = useState("");

  const [managePolicy, setManagePolicy] = useState<LeavePolicy | null>(
    null
  );
  const [ruleForm, setRuleForm] = useState<RuleForm>(EMPTY_RULE);
  const [ruleError, setRuleError] = useState("");
  const [assignmentType, setAssignmentType] =
    useState<LeavePolicyAssignmentType>("ALL_EMPLOYEES");
  const [assignmentTarget, setAssignmentTarget] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  const { data: policies = [], isLoading, isError } =
    useLeavePolicies();

  const { data: leaveTypes = [] } = useActiveLeaveTypes();

  const createMutation = useCreateLeavePolicy();
  const updateMutation = useUpdateLeavePolicy();
  const toggleMutation = useToggleLeavePolicy();
  const saveRuleMutation = useSavePolicyRule();
  const removeRuleMutation = useRemovePolicyRule();
  const initMutation = useInitializeBalances();
  const assignMutation = useAssignPolicy();
  const { data: assignmentCandidates = [] } = usePolicyAssignmentCandidates();
  const activeManagePolicy = managePolicy
    ? policies.find((policy) => policy.id === managePolicy.id) ?? managePolicy
    : null;

  const assignmentTargets = assignmentType === "DEPARTMENT"
    ? [...new Map(assignmentCandidates
        .filter((employee) => employee.department)
        .map((employee) => [employee.department!.id, employee.department!.name])).entries()]
    : assignmentType === "DESIGNATION"
      ? [...new Map(assignmentCandidates
          .filter((employee) => employee.designation)
          .map((employee) => [employee.designation!.id, employee.designation!.name])).entries()]
      : [];

  const filtered = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return policies;

    return policies.filter(
      (p) =>
        p.name.toLowerCase().includes(value) ||
        (p.description || "").toLowerCase().includes(value) ||
        String(p.year).includes(value)
    );
  }, [policies, search]);

  /* ===================== POLICY MODAL ===================== */

  const openAddModal = () => {
    setEditing(null);
    setPolicyForm({
      name: "",
      description: "",
      year: String(new Date().getFullYear()),
    });
    setPolicyError("");
    setShowModal(true);
  };

  const openEditModal = (policy: LeavePolicy) => {
    setEditing(policy);
    setPolicyForm({
      name: policy.name,
      description: policy.description || "",
      year: String(policy.year),
    });
    setPolicyError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (createMutation.isPending || updateMutation.isPending) return;

    setShowModal(false);
    setEditing(null);
    setPolicyError("");
  };

  const handlePolicyChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setPolicyForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePolicySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPolicyError("");

    const name = policyForm.name.trim();
    const year = Number(policyForm.year);

    if (!name || !year) {
      setPolicyError("Name and year are required.");
      return;
    }

    const payload: CreatePolicyPayload = {
      name,
      description: policyForm.description.trim() || undefined,
      year,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({
          id: editing.id,
          data: payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      setShowModal(false);
      setEditing(null);
    } catch (error) {
      setPolicyError(getErrorMessage(error, "Failed to save policy."));
    }
  };

  const handleToggle = async (policy: LeavePolicy) => {
    try {
      await toggleMutation.mutateAsync({
        id: policy.id,
        active: !policy.isActive,
      });
    } catch (error) {
      window.alert(getErrorMessage(error, "Failed to update status."));
    }
  };

  /* ===================== RULES MANAGEMENT ===================== */

  const openManage = (policy: LeavePolicy) => {
    setManagePolicy(policy);
    setRuleForm(EMPTY_RULE);
    setRuleError("");
    setAssignmentType("ALL_EMPLOYEES");
    setAssignmentTarget("");
    setAssignmentError("");
  };

  const closeManage = () => {
    setManagePolicy(null);
    setRuleForm(EMPTY_RULE);
    setRuleError("");
  };

  const handleRuleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setRuleForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!managePolicy) return;

    setRuleError("");

    const leaveTypeId = ruleForm.leaveTypeId;
    const allocation = Number(ruleForm.allocation);

    if (!leaveTypeId || isNaN(allocation)) {
      setRuleError("Leave type and allocation are required.");
      return;
    }

    const payload: CreatePolicyRulePayload = {
      leaveTypeId,
      allocation,
      accrualType: ruleForm.accrualType,
      carryForward: ruleForm.carryForward,
      maxCarryForward: ruleForm.maxCarryForward
        ? Number(ruleForm.maxCarryForward)
        : null,
      encashmentAllowed: ruleForm.encashmentAllowed,
      allowNegativeBalance: ruleForm.allowNegativeBalance,
    };

    try {
      await saveRuleMutation.mutateAsync({
        policyId: managePolicy.id,
        data: payload,
      });

      setRuleForm(EMPTY_RULE);
    } catch (error) {
      setRuleError(getErrorMessage(error, "Failed to save rule."));
    }
  };

  const handleRemoveRule = async (ruleId: string) => {
    if (!managePolicy) return;

    try {
      await removeRuleMutation.mutateAsync({
        policyId: managePolicy.id,
        ruleId,
      });
    } catch (error) {
      window.alert(getErrorMessage(error, "Failed to remove rule."));
    }
  };

  const handleInitialize = async (policy: LeavePolicy) => {
    if (
      !window.confirm(
        `Initialize leave balances for "${policy.name}"? This will allocate balances to all assigned employees.`
      )
    ) {
      return;
    }

    try {
      await initMutation.mutateAsync(policy.id);
      window.alert("Balances initialized successfully.");
    } catch (error) {
      window.alert(
        getErrorMessage(error, "Failed to initialize balances.")
      );
    }
  };

  const handleAddAssignment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!managePolicy) return;
    setAssignmentError("");
    if (assignmentType !== "ALL_EMPLOYEES" && !assignmentTarget) {
      setAssignmentError("Select the employee, department, or designation.");
      return;
    }

    try {
      await assignMutation.mutateAsync({
        policyId: managePolicy.id,
        type: assignmentType,
        ...(assignmentType === "EMPLOYEE" ? { employeeId: assignmentTarget } : {}),
        ...(assignmentType === "DEPARTMENT" ? { departmentId: assignmentTarget } : {}),
        ...(assignmentType === "DESIGNATION" ? { designationId: assignmentTarget } : {}),
      });
      setAssignmentTarget("");
    } catch (error) {
      setAssignmentError(getErrorMessage(error, "Failed to assign the policy."));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-8xl">
        {/* HEADER */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Leave Policies
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Define leave policies and per-type allocation rules
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0BA5F5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4]"
          >
            <Plus size={17} />
            Add Policy
          </button>
        </div>

        {/* STATS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Policies
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {policies.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Active
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {policies.filter((p) => p.isActive).length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Rules
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {policies.reduce(
                (sum, p) => sum + (p._count?.rules || 0),
                0
              )}
            </p>
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-4">
            <div className="relative max-w-md">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search policy..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Policy
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Year
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Rules
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>

                  <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {isLoading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm text-gray-500"
                    >
                      Loading policies...
                    </td>
                  </tr>
                )}

                {!isLoading && isError && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm text-red-500"
                    >
                      Failed to load policies.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center"
                      >
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                          <FileText size={21} />
                        </div>

                        <p className="mt-3 text-sm font-medium text-gray-700">
                          No policies found
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Add your first leave policy to get started.
                        </p>
                      </td>
                    </tr>
                  )}

                {!isLoading &&
                  !isError &&
                  filtered.map((policy) => (
                    <tr
                      key={policy.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                            <FileText size={16} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {policy.name}
                            </p>

                            {policy.description && (
                              <p className="mt-0.5 max-w-[280px] truncate text-xs text-gray-400">
                                {policy.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {policy.year}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {policy._count?.rules || 0} rule(s)
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                            policy.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {policy.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openManage(policy)}
                            className="flex h-9 items-center gap-1.5 rounded-lg border border-blue-100 px-2.5 text-blue-600 transition hover:bg-blue-50"
                            title="Manage Rules"
                          >
                            <Settings2 size={15} />
                            Rules
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(policy)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 text-blue-600 transition hover:bg-blue-50"
                            title="Edit"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggle(policy)}
                            disabled={toggleMutation.isPending}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
                              policy.isActive
                                ? "border-amber-100 text-amber-600 hover:bg-amber-50"
                                : "border-green-100 text-green-600 hover:bg-green-50"
                            }`}
                            title={
                              policy.isActive ? "Deactivate" : "Activate"
                            }
                          >
                            {policy.isActive ? (
                              <PowerOff size={15} />
                            ) : (
                              <Power size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* POLICY MODAL */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                  <FileText size={18} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    {editing ? "Edit Policy" : "Add Policy"}
                  </h2>

                  <p className="text-xs text-gray-400">
                    {editing
                      ? "Update policy information"
                      : "Create a new leave policy"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={
                  createMutation.isPending || updateMutation.isPending
                }
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePolicySubmit}>
              <div className="space-y-5 p-6">
                {policyError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {policyError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Policy Name
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={policyForm.name}
                    onChange={handlePolicyChange}
                    placeholder="e.g. Standard Leave Policy"
                    disabled={
                      createMutation.isPending ||
                      updateMutation.isPending
                    }
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Year
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="number"
                    name="year"
                    value={policyForm.year}
                    onChange={handlePolicyChange}
                    disabled={
                      createMutation.isPending ||
                      updateMutation.isPending
                    }
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={policyForm.description}
                    onChange={handlePolicyChange}
                    rows={3}
                    disabled={
                      createMutation.isPending ||
                      updateMutation.isPending
                    }
                    placeholder="Brief description of this policy..."
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={
                    createMutation.isPending ||
                    updateMutation.isPending
                  }
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createMutation.isPending ||
                    updateMutation.isPending
                  }
                  className="rounded-lg bg-[#0BA5F5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:opacity-60"
                >
                  {createMutation.isPending ||
                  updateMutation.isPending
                    ? "Saving..."
                    : editing
                      ? "Update Policy"
                      : "Add Policy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RULES MANAGEMENT MODAL */}

      {managePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Rules — {activeManagePolicy?.name}
                </h2>

                <p className="text-xs text-gray-400">
                  Define leave allocation per leave type
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleInitialize(activeManagePolicy ?? managePolicy)}
                  disabled={
                    initMutation.isPending ||
                    !activeManagePolicy?.assignments?.length ||
                    !activeManagePolicy?.rules?.length
                  }
                  className="flex items-center gap-1.5 rounded-lg bg-[#0BA5F5] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#078fd4] disabled:opacity-60"
                  title="Initialize Balances"
                >
                  <RefreshCw size={14} />
                  Initialize Balances
                </button>

                <button
                  type="button"
                  onClick={closeManage}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {ruleError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {ruleError}
                </div>
              )}

              <section className="mb-6 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Policy assignments</h3>
                    <p className="mt-1 text-xs text-gray-500">Choose which staff receive this year&apos;s balances.</p>
                  </div>
                  <Users size={17} className="text-blue-600" />
                </div>
                {assignmentError && (
                  <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{assignmentError}</p>
                )}
                <form onSubmit={handleAddAssignment} className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                  <select
                    value={assignmentType}
                    onChange={(event) => {
                      setAssignmentType(event.target.value as LeavePolicyAssignmentType);
                      setAssignmentTarget("");
                      setAssignmentError("");
                    }}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="ALL_EMPLOYEES">All active employees</option>
                    <option value="DEPARTMENT">Department</option>
                    <option value="DESIGNATION">Designation</option>
                    <option value="EMPLOYEE">Individual employee</option>
                  </select>
                  {assignmentType === "ALL_EMPLOYEES" ? (
                    <div className="flex items-center px-2 text-xs text-gray-500">Applies to active employees and managers</div>
                  ) : (
                    <select
                      value={assignmentTarget}
                      onChange={(event) => setAssignmentTarget(event.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                    >
                      <option value="">Select a target</option>
                      {assignmentType === "EMPLOYEE"
                        ? assignmentCandidates.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                              {employee.name} · {employee.email}
                            </option>
                          ))
                        : assignmentTargets.map(([id, name]) => (
                            <option key={id} value={id}>{name}</option>
                          ))}
                    </select>
                  )}
                  <button
                    type="submit"
                    disabled={assignMutation.isPending}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {assignMutation.isPending ? "Adding..." : "Add assignment"}
                  </button>
                </form>
                <div className="mt-3 space-y-2">
                  {(activeManagePolicy?.assignments ?? []).map((assignment) => {
                    const label = assignment.type === "ALL_EMPLOYEES"
                      ? "All active employees"
                      : assignment.type === "DEPARTMENT"
                        ? `Department: ${assignment.department?.name ?? assignment.departmentId}`
                        : assignment.type === "DESIGNATION"
                          ? `Designation: ${assignment.designation?.name ?? assignment.designationId}`
                          : `Employee: ${assignment.employee?.name ?? assignment.employeeId}`;
                    return (
                      <div key={assignment.id} className="rounded-lg bg-white px-3 py-2 text-xs text-gray-700">
                        <span>{label}</span>
                      </div>
                    );
                  })}
                  {!activeManagePolicy?.assignments?.length && (
                    <p className="text-xs text-gray-500">No staff assignments yet.</p>
                  )}
                </div>
              </section>

              {/* EXISTING RULES */}

              <div className="mb-6 space-y-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  Existing Rules
                </h3>

                {!activeManagePolicy?.rules ||
                activeManagePolicy.rules.length === 0 ? (
                  <p className="text-sm text-gray-400">
                    No rules configured yet.
                  </p>
                ) : (
                  activeManagePolicy.rules.map((rule) => (
                    <div
                      key={rule.id}
                      className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {rule.leaveType?.name ||
                            rule.leaveTypeId}{" "}
                          <span className="font-normal text-gray-400">
                            ({rule.leaveType?.code})
                          </span>
                        </p>

                        <p className="mt-0.5 text-xs text-gray-500">
                          Allocation: {rule.allocation} ·{" "}
                          {rule.accrualType}
                          {rule.carryForward
                            ? " · Carry Forward"
                            : ""}
                          {rule.encashmentAllowed
                            ? " · Encashable"
                            : ""}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveRule(rule.id)}
                        disabled={removeRuleMutation.isPending}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        title="Remove Rule"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* ADD RULE */}

              <form
                onSubmit={handleAddRule}
                className="rounded-xl border border-gray-200 bg-white p-4"
              >
                <h3 className="mb-3 text-sm font-semibold text-gray-700">
                  Add / Update Rule
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">
                      Leave Type
                    </label>

                    <select
                      name="leaveTypeId"
                      value={ruleForm.leaveTypeId}
                      onChange={handleRuleChange}
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    >
                      <option value="">
                        {leaveTypes.length === 0
                          ? "No active leave types"
                          : "Select leave type"}
                      </option>

                      {leaveTypes.map((lt) => (
                        <option key={lt.id} value={lt.id}>
                          {lt.name} ({lt.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">
                      Allocation (days)
                    </label>

                    <input
                      type="number"
                      name="allocation"
                      value={ruleForm.allocation}
                      onChange={handleRuleChange}
                      placeholder="e.g. 12"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">
                      Accrual Type
                    </label>

                    <select
                      name="accrualType"
                      value={ruleForm.accrualType}
                      onChange={handleRuleChange}
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    >
                      {ACCRUAL_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0) +
                            type.slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">
                      Max Carry Forward (days)
                    </label>

                    <input
                      type="number"
                      name="maxCarryForward"
                      value={ruleForm.maxCarryForward}
                      onChange={handleRuleChange}
                      placeholder="Optional"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3">
                  {(
                    [
                      ["carryForward", "Carry Forward"],
                      ["encashmentAllowed", "Encashable"],
                      ["allowNegativeBalance", "Negative Bal."],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        name={key}
                        checked={ruleForm[key]}
                        onChange={handleRuleChange}
                        className="h-4 w-4 rounded border-gray-300 text-[#0BA5F5] focus:ring-[#0BA5F5]"
                      />

                      {label}
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={saveRuleMutation.isPending}
                  className="mt-4 flex items-center gap-1.5 rounded-lg bg-[#0BA5F5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:opacity-60"
                >
                  <CircleCheck size={15} />
                  {saveRuleMutation.isPending
                    ? "Saving..."
                    : "Save Rule"}
                </button>
              </form>
            </div>

            <div className="flex justify-end border-t border-gray-100 bg-gray-50 px-6 py-4">
              <button
                type="button"
                onClick={closeManage}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

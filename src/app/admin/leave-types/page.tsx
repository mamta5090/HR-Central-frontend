"use client";

import { useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  X,
  CalendarDays,
  Power,
  PowerOff,
  Tag,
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
  useLeaveTypes,
  useCreateLeaveType,
  useUpdateLeaveType,
  useToggleLeaveType,
} from "@/hooks/useLeaveTypes";

import {
  LeaveType,
  LeaveCategory,
  CreateLeaveTypePayload,
} from "@/types/leave";

const CATEGORIES: LeaveCategory[] = [
  "PERSONAL",
  "SICK",
  "EARNED",
  "RESTRICTED",
  "LOSS_OF_PAY",
  "MATERNITY",
  "PATERNITY",
  "COMP_OFF",
  "OTHER",
];

type FormData = {
  name: string;
  code: string;
  description: string;
  category: LeaveCategory;
  isPaid: boolean;
  allowHalfDay: boolean;
  requiresApproval: boolean;
  requiresDocument: boolean;
  canEmployeeApply: boolean;
};

const EMPTY_FORM: FormData = {
  name: "",
  code: "",
  description: "",
  category: "OTHER",
  isPaid: true,
  allowHalfDay: true,
  requiresApproval: true,
  requiresDocument: false,
  canEmployeeApply: true,
};

export default function LeaveTypesPage() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<LeaveType | null>(null);
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
  const [error, setError] = useState("");

  const { data: leaveTypes = [], isLoading, isError } =
    useLeaveTypes();

  const createMutation = useCreateLeaveType();
  const updateMutation = useUpdateLeaveType();
  const toggleMutation = useToggleLeaveType();

  const filtered = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return leaveTypes;

    return leaveTypes.filter(
      (item) =>
        item.name.toLowerCase().includes(value) ||
        item.code.toLowerCase().includes(value) ||
        (item.description || "").toLowerCase().includes(value)
    );
  }, [leaveTypes, search]);

  const openAddModal = () => {
    setEditing(null);
    setFormData(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (item: LeaveType) => {
    setEditing(item);
    setFormData({
      name: item.name,
      code: item.code,
      description: item.description || "",
      category: item.category,
      isPaid: item.isPaid,
      allowHalfDay: item.allowHalfDay,
      requiresApproval: item.requiresApproval,
      requiresDocument: item.requiresDocument,
      canEmployeeApply: item.canEmployeeApply,
    });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (createMutation.isPending || updateMutation.isPending) return;

    setShowModal(false);
    setEditing(null);
    setFormData(EMPTY_FORM);
    setError("");
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked =
      (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const code = formData.code.trim().toUpperCase();

    if (!name || !code) {
      setError("Name and code are required.");
      return;
    }

    const payload: CreateLeaveTypePayload = {
      name,
      code,
      description: formData.description.trim() || undefined,
      category: formData.category,
      isPaid: formData.isPaid,
      allowHalfDay: formData.allowHalfDay,
      requiresApproval: formData.requiresApproval,
      requiresDocument: formData.requiresDocument,
      canEmployeeApply: formData.canEmployeeApply,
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
      setFormData(EMPTY_FORM);
    } catch (error) {
      setError(getErrorMessage(error, "Failed to save leave type."));
    }
  };

  const handleToggle = async (item: LeaveType) => {
    try {
      await toggleMutation.mutateAsync({
        id: item.id,
        active: !item.isActive,
      });
    } catch (error) {
      window.alert(getErrorMessage(error, "Failed to update status."));
    }
  };

  const saving =
    createMutation.isPending || updateMutation.isPending;

  const activeCount = leaveTypes.filter((i) => i.isActive).length;

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-8xl">
        {/* HEADER */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Leave Types
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Configure the types of leave available to employees
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0BA5F5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4]"
          >
            <Plus size={17} />
            Add Leave Type
          </button>
        </div>

        {/* STATS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Types
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {leaveTypes.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Active
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Inactive
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {leaveTypes.length - activeCount}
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
                placeholder="Search leave type..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Name
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Code
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Category
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Paid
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
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-gray-500"
                    >
                      Loading leave types...
                    </td>
                  </tr>
                )}

                {!isLoading && isError && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-red-500"
                    >
                      Failed to load leave types.
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  !isError &&
                  filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center"
                      >
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                          <Tag size={21} />
                        </div>

                        <p className="mt-3 text-sm font-medium text-gray-700">
                          No leave types found
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Add your first leave type to get started.
                        </p>
                      </td>
                    </tr>
                  )}

                {!isLoading &&
                  !isError &&
                  filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                            <CalendarDays size={16} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {item.name}
                            </p>

                            {item.description && (
                              <p className="mt-0.5 max-w-[280px] truncate text-xs text-gray-400">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600">
                          {item.code}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.category}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.isPaid ? "Paid" : "Unpaid"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 text-blue-600 transition hover:bg-blue-50"
                            title="Edit"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggle(item)}
                            disabled={toggleMutation.isPending}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              item.isActive
                                ? "border-amber-100 text-amber-600 hover:bg-amber-50"
                                : "border-green-100 text-green-600 hover:bg-green-50"
                            }`}
                            title={
                              item.isActive ? "Deactivate" : "Activate"
                            }
                          >
                            {item.isActive ? (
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

      {/* MODAL */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                  <CalendarDays size={18} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    {editing ? "Edit Leave Type" : "Add Leave Type"}
                  </h2>

                  <p className="text-xs text-gray-400">
                    {editing
                      ? "Update leave type information"
                      : "Create a new leave type"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Name
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Casual Leave"
                    disabled={saving}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Code
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="e.g. CL"
                    disabled={saving}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm uppercase outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    disabled={saving}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category
                          .replace(/_/g, " ")
                          .toLowerCase()
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    disabled={saving}
                    placeholder="Brief description of this leave type..."
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:opacity-60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ["isPaid", "Paid Leave"],
                      ["allowHalfDay", "Allow Half Day"],
                      ["requiresApproval", "Requires Approval"],
                      ["requiresDocument", "Requires Document"],
                      [
                        "canEmployeeApply",
                        "Employee Can Apply",
                      ],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        name={key}
                        checked={formData[key]}
                        onChange={handleChange}
                        disabled={saving}
                        className="h-4 w-4 rounded border-gray-300 text-[#0BA5F5] focus:ring-[#0BA5F5]"
                      />

                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0BA5F5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Update Leave Type"
                      : "Add Leave Type"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

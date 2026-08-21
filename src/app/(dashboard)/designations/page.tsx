"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Briefcase,
  Users,
  X,
  Building2,
} from "lucide-react";

import { useDesignation } from "../../../hooks/useDepartments";
import { useDepartment } from "../../../hooks/useDepartments";

type Department = {
  id: string;
  name: string;
};

type Designation = {
  id: string;
  name: string;
  description?: string | null;
  departmentId?: string | null;
  department?: {
    id: string;
    name: string;
  } | null;
  employeeCount?: number;
};

export default function DesignationsPage() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingDesignation, setEditingDesignation] =
    useState<Designation | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    departmentId: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------
  // TANSTACK QUERY
  // -----------------------------

  const {
    data: designations = [],
    isLoading,
    isError,
  } = useDesignation();

  const {
    data: departments = [],
    isLoading: departmentsLoading,
  } = useDepartment();

  // -----------------------------
  // SEARCH
  // -----------------------------

  const filteredDesignations = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) {
      return designations;
    }

    return designations.filter((designation: Designation) => {
      return (
        designation.name.toLowerCase().includes(value) ||
        designation.department?.name
          ?.toLowerCase()
          .includes(value) ||
        designation.description
          ?.toLowerCase()
          .includes(value)
      );
    });
  }, [designations, search]);

  // -----------------------------
  // ADD
  // -----------------------------

  const openAddModal = () => {
    setEditingDesignation(null);

    setFormData({
      name: "",
      description: "",
      departmentId: "",
    });

    setError("");
    setShowModal(true);
  };

  // -----------------------------
  // EDIT
  // -----------------------------

  const openEditModal = (designation: Designation) => {
    setEditingDesignation(designation);

    setFormData({
      name: designation.name || "",
      description: designation.description || "",
      departmentId: designation.departmentId || "",
    });

    setError("");
    setShowModal(true);
  };

  // -----------------------------
  // CLOSE
  // -----------------------------

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingDesignation(null);
    setError("");
  };

  // -----------------------------
  // INPUT CHANGE
  // -----------------------------

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // -----------------------------
  // SUBMIT
  // -----------------------------

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!formData.name.trim()) {
      setError("Designation name is required.");
      return;
    }

    try {
      setSaving(true);

      /*
       * IMPORTANT:
       * Create/update/delete API ka logic
       * tumhare custom hook ke mutation mein hona chahiye.
       *
       * Yahan direct api.post/put nahi karna.
       */

      // TODO:
      // createDesignation(...)
      // updateDesignation(...)

      closeModal();
    } catch (error: any) {
      console.error(error);

      setError(
        error?.response?.data?.message ||
          "Failed to save designation."
      );
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // DELETE
  // -----------------------------

  const handleDelete = async (
    designation: Designation
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${designation.name}"?`
    );

    if (!confirmed) return;

    /*
     * deleteDesignation mutation yahan call hoga.
     */
  };

  // -----------------------------
  // UI
  // -----------------------------

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Designations
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage employee designations and job roles
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0BA5F5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#078fd4]"
          >
            <Plus size={17} />
            Add Designation
          </button>
        </div>

        {/* STATS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Total Designations
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {designations.length}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                <Briefcase size={19} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Employees
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {designations.reduce(
                    (total: number, item: Designation) =>
                      total + (item.employeeCount || 0),
                    0
                  )}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-500">
                <Users size={19} />
              </div>
            </div>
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
                placeholder="Search designation..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
              />

            </div>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px]">

              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase text-gray-500">
                    Designation
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase text-gray-500">
                    Department
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase text-gray-500">
                    Employees
                  </th>

                  <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase text-gray-500">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody>

                {isLoading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-gray-500"
                    >
                      Loading designations...
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-red-500"
                    >
                      Failed to load designations.
                    </td>
                  </tr>
                ) : filteredDesignations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center"
                    >

                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                        <Briefcase size={21} />
                      </div>

                      <p className="mt-3 text-sm font-medium text-gray-700">
                        No designations found
                      </p>

                    </td>
                  </tr>
                ) : (
                  filteredDesignations.map(
                    (designation: Designation) => (
                      <tr
                        key={designation.id}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                      >

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                              <Briefcase size={16} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {designation.name}
                              </p>

                              {designation.description && (
                                <p className="max-w-[280px] truncate text-xs text-gray-400">
                                  {designation.description}
                                </p>
                              )}
                            </div>

                          </div>
                        </td>

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2 text-sm text-gray-600">

                            <Building2
                              size={15}
                              className="text-gray-400"
                            />

                            {designation.department?.name ||
                              "All Departments"}

                          </div>

                        </td>

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <Users
                              size={15}
                              className="text-gray-400"
                            />

                            <span className="text-sm text-gray-700">
                              {designation.employeeCount || 0}
                            </span>

                          </div>

                        </td>

                        <td className="px-6 py-4">

                          <div className="flex justify-end gap-2">

                            <button
                              onClick={() =>
                                openEditModal(designation)
                              }
                              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              onClick={() =>
                                handleDelete(designation)
                              }
                              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>

                          </div>

                        </td>

                      </tr>
                    )
                  )
                )}

              </tbody>

            </table>

          </div>
        </div>
      </div>

      {/* MODAL */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b px-6 py-5">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
                  <Briefcase size={18} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    {editingDesignation
                      ? "Edit Designation"
                      : "Add Designation"}
                  </h2>

                  <p className="text-xs text-gray-400">
                    {editingDesignation
                      ? "Update designation information"
                      : "Create a new employee designation"}
                  </p>
                </div>

              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="space-y-5 p-6">

                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Designation Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Software Engineer"
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none focus:border-[#0BA5F5]"
                  />
                </div>

                <div>

                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Department
                  </label>

                  <div className="relative">

                    <Building2
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <select
                      name="departmentId"
                      value={formData.departmentId}
                      onChange={handleChange}
                      disabled={departmentsLoading}
                      className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none focus:border-[#0BA5F5]"
                    >
                      <option value="">
                        {departmentsLoading
                          ? "Loading departments..."
                          : "Select department"}
                      </option>

                      {departments.map(
                        (department: Department) => (
                          <option
                            key={department.id}
                            value={department.id}
                          >
                            {department.name}
                          </option>
                        )
                      )}

                    </select>

                  </div>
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
                    placeholder="Brief description..."
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#0BA5F5]"
                  />

                </div>

              </div>

              <div className="flex justify-end gap-3 border-t bg-gray-50 px-6 py-4">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0BA5F5] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingDesignation
                    ? "Update Designation"
                    : "Add Designation"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
}
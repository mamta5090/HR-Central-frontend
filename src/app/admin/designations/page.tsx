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

import {
  useDesignations,
  useCreateDesignation,
  useUpdateDesignation,
  useDeleteDesignation,
} from "@/hooks/useDesignations";

import { useDepartments } from "@/hooks/useDepartments";

import type {
  Designation,
} from "@/types/designation";

type FormData = {
  name: string;
  description: string;
  departmentId: string;
};

export default function DesignationsPage() {

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [editingDesignation, setEditingDesignation] =
    useState<Designation | null>(null);

  const [formData, setFormData] =
    useState<FormData>({
      name: "",
      description: "",
      departmentId: "",
    });

  const [error, setError] = useState("");



  const {
    data: designations = [],
    isLoading,
    isError,
  } = useDesignations();



  const {
    data: departments = [],
    isLoading: departmentsLoading,
    isError: departmentsError,
  } = useDepartments();



  const createMutation =
    useCreateDesignation();


  const updateMutation =
    useUpdateDesignation();



  const deleteMutation =
    useDeleteDesignation();



  const filteredDesignations =
    useMemo(() => {
      const value =
        search.toLowerCase().trim();

      if (!value) {
        return designations;
      }

      return designations.filter(
        (designation) => {
          return (
            designation.name
              .toLowerCase()
              .includes(value) ||

            designation.department?.name
              ?.toLowerCase()
              .includes(value) ||

            designation.description
              ?.toLowerCase()
              .includes(value)
          );
        }
      );
    }, [designations, search]);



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



  const openEditModal = (
    designation: Designation
  ) => {
    setEditingDesignation(designation);

    setFormData({
      name: designation.name || "",
      description:
        designation.description || "",
      departmentId:
        designation.departmentId || "",
    });

    setError("");

    setShowModal(true);
  };



  const closeModal = () => {
    if (
      createMutation.isPending ||
      updateMutation.isPending
    ) {
      return;
    }

    setShowModal(false);

    setEditingDesignation(null);

    setFormData({
      name: "",
      description: "",
      departmentId: "",
    });

    setError("");
  };

const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
const [selectedDesignation, setSelectedDesignation] =
  useState<Designation | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } =
      e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };



  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const name =
      formData.name.trim();

    const description =
      formData.description.trim();

    if (!name) {
      setError(
        "Designation name is required."
      );

      return;
    }

    const payload = {
      name,
      description: description || undefined,
      departmentId:
        formData.departmentId ||
        undefined,
    };

    try {


      if (editingDesignation) {
        await updateMutation.mutateAsync({
          id: editingDesignation.id,
          data: payload,
        });
      }


      else {
        await createMutation.mutateAsync(
          payload
        );
      }

      setFormData({
        name: "",
        description: "",
        departmentId: "",
      });

      setEditingDesignation(null);

      setShowModal(false);

    } catch (error: any) {
      console.error(
        "Designation save error:",
        error
      );

      setError(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to save designation."
      );
    }
  };

  /* =====================================================
     DELETE
  ===================================================== */

  const handleDelete = async (
    designation: Designation
  ) => {
 

    try {
      await deleteMutation.mutateAsync(
        designation.id
      );
    } catch (error: any) {
      console.error(
        "Delete designation error:",
        error
      );

      window.alert(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete designation."
      );
    }
  };

  /* =====================================================
     LOADING STATE
  ===================================================== */

  const saving =
    createMutation.isPending ||
    updateMutation.isPending;

  /* =====================================================
     EMPLOYEE COUNT
  ===================================================== */

  const totalEmployees =
    designations.reduce(
      (total, designation) =>
        total +
        (designation.employeeCount || 0),
      0
    );

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-6 lg:p-8">

      <div className="mx-auto max-w-8xl">

        {/* =================================================
            HEADER
        ================================================= */}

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
            type="button"
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0BA5F5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4]"
          >
            <Plus size={17} />

            Add Designation
          </button>

        </div>

        {/* =================================================
            STATS
        ================================================= */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* TOTAL DESIGNATIONS */}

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

          {/* EMPLOYEES */}

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-medium text-gray-500">
                  Employees
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {totalEmployees}
                </p>

              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-500">
                <Users size={19} />
              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            TABLE
        ================================================= */}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          {/* SEARCH */}

          <div className="border-b border-gray-100 p-4">

            <div className="relative max-w-md">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search designation..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
              />

            </div>

          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px]">

              <thead>

                <tr className="border-b border-gray-100 bg-gray-50">

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Designation
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Department
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Employees
                  </th>

                  <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {/* LOADING */}

                {isLoading && (
                  <tr>

                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-gray-500"
                    >
                      Loading designations...
                    </td>

                  </tr>
                )}

                {/* ERROR */}

                {!isLoading && isError && (
                  <tr>

                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-red-500"
                    >
                      Failed to load designations.
                    </td>

                  </tr>
                )}

                {/* EMPTY */}

                {!isLoading &&
                  !isError &&
                  filteredDesignations.length ===
                  0 && (
                    <tr>

                      <td
                        colSpan={4}
                        className="px-6 py-12 text-center"
                      >

                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">

                          <Briefcase
                            size={21}
                          />

                        </div>

                        <p className="mt-3 text-sm font-medium text-gray-700">
                          No designations found
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Add your first designation to get started.
                        </p>

                      </td>

                    </tr>
                  )}

                {/* DATA */}

                {!isLoading &&
                  !isError &&
                  filteredDesignations.map(
                    (designation) => (
                      <tr
                        key={designation.id}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                      >

                        {/* DESIGNATION */}

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">

                              <Briefcase
                                size={16}
                              />

                            </div>

                            <div>

                              <p className="text-sm font-semibold text-gray-900">
                                {designation.name}
                              </p>

                              {designation.description && (
                                <p className="mt-0.5 max-w-[280px] truncate text-xs text-gray-400">
                                  {
                                    designation.description
                                  }
                                </p>
                              )}

                            </div>

                          </div>

                        </td>

                        {/* DEPARTMENT */}

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2 text-sm text-gray-600">

                            <Building2
                              size={15}
                              className="text-gray-400"
                            />

                            {designation
                              .department
                              ?.name ||
                              "All Departments"}

                          </div>

                        </td>

                        {/* EMPLOYEES */}

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <Users
                              size={15}
                              className="text-gray-400"
                            />

                            <span className="text-sm text-gray-700">
                              {
                                designation.employeeCount ||
                                0
                              }
                            </span>

                          </div>

                        </td>

                        {/* ACTIONS */}

                        <td className="px-6 py-4">

                          <div className="flex justify-end gap-2">

                            {/* EDIT */}

                            <button
                              type="button"
                              onClick={() =>
                                openEditModal(
                                  designation
                                )
                              }
                              className="  flex
    h-9
    w-9
    items-center
    justify-center
    rounded-lg
    border
    border-blue-100
    text-blue-600
    transition
    hover:bg-blue-50
  "
                              title="Edit"
                            >

                              <Pencil
                                size={15}
                              />

                            </button>

                            {/* DELETE */}

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  designation
                                )
                              }
                              disabled={
                                deleteMutation.isPending
                              }
                              className=" flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            border
            border-red-100
            text-red-500
            transition
            hover:bg-red-50
            disabled:cursor-not-allowed
            disabled:opacity-50"
                              title="Delete"
                            >

                              <Trash2
                                size={15}
                              />

                            </button>

                          </div>

                        </td>

                      </tr>
                    )
                  )}

              </tbody>

            </table>

          </div>

        </div>

      </div>

      {/* ===================================================
          MODAL
      =================================================== */}

      {showDeleteConfirm && selectedDesignation && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
      
      <h2 className="text-lg font-semibold text-gray-900">
        Delete Designation
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-gray-700">
          "{selectedDesignation.name}"
        </span>
        ? This action cannot be undone.
      </p>

      {deleteMutation.isError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          Failed to delete designation.
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            setShowDeleteConfirm(false);
            setSelectedDesignation(null);
          }}
          disabled={deleteMutation.isPending}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            if (!selectedDesignation) return;

            deleteMutation.mutate(selectedDesignation.id, {
              onSuccess: () => {
                setShowDeleteConfirm(false);
                setSelectedDesignation(null);
              },
            });
          }}
          disabled={deleteMutation.isPending}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleteMutation.isPending ? "Deleting..." : "Delete"}
        </button>
      </div>

    </div>
  </div>
)}

      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">

          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">

                  <Briefcase
                    size={18}
                  />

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
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              >

                <X size={18} />

              </button>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
            >

              <div className="space-y-5 p-6">

                {/* ERROR */}

                {error && (

                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>

                )}

                {/* NAME */}

                <div>

                  <label className="mb-1.5 block text-sm font-medium text-gray-700">

                    Designation Name

                    <span className="text-red-500">
                      {" "}*
                    </span>

                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Software Engineer"
                    disabled={saving}
                    className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                </div>

                {/* DEPARTMENT */}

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
                      value={
                        formData.departmentId
                      }
                      onChange={handleChange}
                      disabled={
                        departmentsLoading ||
                        saving
                      }
                      className="h-11 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                      <option value="">
                        {departmentsLoading
                          ? "Loading departments..."
                          : departmentsError
                            ? "Failed to load departments"
                            : "Select department"}
                      </option>

                      {departments.map(
                        (department) => (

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

                {/* DESCRIPTION */}

                <div>

                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={
                      formData.description
                    }
                    onChange={handleChange}
                    rows={3}
                    disabled={saving}
                    placeholder="Brief description of this designation..."
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                </div>

              </div>

              {/* FOOTER */}

              <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0BA5F5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:cursor-not-allowed disabled:opacity-60"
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
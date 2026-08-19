"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Users,
  Plus,
  Search,
  Trash2,
  Pencil,
  ChevronRight,
} from "lucide-react";
import { api } from "../../../lib/axios";

/* =========================================================
   TYPES
========================================================= */

type DepartmentApiResponse = {
  id: number | string;
  name?: string;
  employeeCount?: number;
  employees?: number;
};

type Department = {
  id: string;
  name: string;
  employees: number;
};

/* =========================================================
   PAGE
========================================================= */

export default function DepartmentsPage() {
  const router = useRouter();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  /* =======================================================
     FETCH DEPARTMENTS
  ======================================================= */

  useEffect(() => {
    fetchAllDepartments();
  }, []);

  const fetchAllDepartments = async () => {
    try {
      setLoading(true);

  const response = await api.get('/departments/');

      console.log("Department API response:", response.data);

      /*
        Supported backend responses:

        1.
        [
          {
            id: 1,
            name: "Engineering"
          }
        ]

        2.
        {
          departments: [...]
        }

        3.
        {
          data: [...]
        }

        4.
        {
          success: true,
          data: [...]
        }
      */

      let apiDepartments: DepartmentApiResponse[] = [];

      if (Array.isArray(response.data)) {
        apiDepartments = response.data;
      } else if (
        response.data &&
        Array.isArray(response.data.departments)
      ) {
        apiDepartments = response.data.departments;
      } else if (
        response.data &&
        Array.isArray(response.data.data)
      ) {
        apiDepartments = response.data.data;
      }

      /*
        Convert API response into our frontend format.
      */

      const formattedDepartments: Department[] =
        apiDepartments
          .filter(
            (department) =>
              department.id !== undefined &&
              department.id !== null
          )
          .map((department) => ({
            id: String(department.id),
            name:
              department.name?.trim() ||
              "Unnamed Department",

            /*
              Use employeeCount/employees if backend sends it.
              Otherwise show 0.

              DO NOT use hardcoded employee counts.
            */
            employees:
              typeof department.employeeCount === "number"
                ? department.employeeCount
                : typeof department.employees === "number"
                  ? department.employees
                  : 0,
          }));

      setDepartments(formattedDepartments);
    } catch (error) {
      console.error(
        "Error fetching departments:",
        error
      );

      setDepartments([]);
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     SEARCH
  ======================================================= */

  const filteredDepartments = useMemo(() => {
    const searchValue = search
      .toLowerCase()
      .trim();

    if (!searchValue) {
      return departments;
    }

    return departments.filter((department) =>
      department.name
        .toLowerCase()
        .includes(searchValue)
    );
  }, [departments, search]);

  /* =======================================================
     TOTAL EMPLOYEES
  ======================================================= */

  const totalEmployees = useMemo(() => {
    return departments.reduce(
      (total, department) =>
        total + department.employees,
      0
    );
  }, [departments]);

  /* =======================================================
     ADD DEPARTMENT
  ======================================================= */

  const handleAddDepartment = () => {
    router.push("/departments/add");
  };

  /* =======================================================
     EDIT DEPARTMENT
  ======================================================= */

  const handleEdit = (
    department: Department
  ) => {
    router.push(
      `/departments/edit/${department.id}`
    );
  };

  /* =======================================================
     DELETE DEPARTMENT
  ======================================================= */

  const handleDelete = async (
    id: string
  ) => {
    const department = departments.find(
      (item) => item.id === id
    );

    if (!department) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleteLoading(id);

     await api.delete(`/departments/${id}`);

      /*
        Remove department from UI
        after successful API deletion.
      */

      setDepartments((prev) =>
        prev.filter(
          (department) =>
            department.id !== id
        )
      );

      alert(
        "Department deleted successfully."
      );
    } catch (error) {
      console.error(
        "Error deleting department:",
        error
      );

      alert(
        "Failed to delete department."
      );
    } finally {
      setDeleteLoading(null);
    }
  };

  /* =======================================================
     OPEN EMPLOYEES
  ======================================================= */

  const handleDepartmentClick = (
    id: string
  ) => {
    router.push(
      `/departments/${id}/employees`
    );
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>

          {/* BREADCRUMB */}

          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">

            <span>
              Dashboard
            </span>

            <ChevronRight
              size={14}
              className="text-gray-300"
            />

            <span className="font-medium text-[#2563eb]">
              Departments
            </span>

          </div>

          {/* TITLE */}

          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Departments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your company departments
          </p>

        </div>

        {/* ADD BUTTON */}

        <button
          onClick={handleAddDepartment}
          className="
            flex
            w-fit
            items-center
            gap-2
            rounded-lg
            bg-[#2563eb]
            px-4
            py-2.5
            text-sm
            font-medium
            text-white
            transition
            hover:bg-[#1d4ed8]
          "
        >
          <Plus size={17} />

          Add Department
        </button>

      </div>

      {/* =====================================================
          STATISTICS
      ====================================================== */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* TOTAL DEPARTMENTS */}

        <div className="rounded-xl border border-gray-200 bg-white p-5">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={21} />
            </div>

            <div>

              <p className="text-xs text-gray-500">
                Total Departments
              </p>

              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {loading
                  ? "—"
                  : departments.length}
              </h2>

              <p className="mt-0.5 text-[11px] text-gray-400">
                All departments
              </p>

            </div>

          </div>

        </div>

        {/* TOTAL EMPLOYEES */}

        <div className="rounded-xl border border-gray-200 bg-white p-5">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Users size={21} />
            </div>

            <div>

              <p className="text-xs text-gray-500">
                Total Employees
              </p>

              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {loading
                  ? "—"
                  : totalEmployees}
              </h2>

              <p className="mt-0.5 text-[11px] text-gray-400">
                Across all departments
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          DEPARTMENT LIST
      ====================================================== */}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        {/* HEADER */}

        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h2 className="text-base font-semibold text-gray-900">
              Departments
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              View all departments and employee count
            </p>

          </div>

          {/* SEARCH */}

          <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-200 px-3 sm:w-[260px]">

            <Search
              size={16}
              className="shrink-0 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search department..."
              className="
                w-full
                bg-transparent
                text-xs
                outline-none
                placeholder:text-gray-400
              "
            />

          </div>

        </div>

        {/* ===================================================
            LOADING
        ==================================================== */}

        {loading && (
          <div className="px-5 py-12 text-center">

            <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />

            <p className="text-sm text-gray-400">
              Loading departments...
            </p>

          </div>
        )}

        {/* ===================================================
            DESKTOP
        ==================================================== */}

        {!loading &&
          filteredDepartments.length > 0 && (
            <div className="hidden md:block">

              {filteredDepartments.map(
                (department, index) => (
                  <DepartmentRow
                    key={`department-${department.id}`}
                    department={department}
                    index={index}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onDepartmentClick={
                      handleDepartmentClick
                    }
                    deleteLoading={
                      deleteLoading
                    }
                  />
                )
              )}

            </div>
          )}

        {/* ===================================================
            MOBILE
        ==================================================== */}

        {!loading &&
          filteredDepartments.length > 0 && (
            <div className="divide-y divide-gray-100 md:hidden">

              {filteredDepartments.map(
                (department, index) => (
                  <DepartmentMobileCard
                    key={`mobile-department-${department.id}`}
                    department={department}
                    index={index}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onDepartmentClick={
                      handleDepartmentClick
                    }
                    deleteLoading={
                      deleteLoading
                    }
                  />
                )
              )}

            </div>
          )}

        {/* ===================================================
            EMPTY
        ==================================================== */}

        {!loading &&
          filteredDepartments.length === 0 && (
            <div className="px-5 py-14 text-center">

              <Building2
                size={32}
                className="mx-auto mb-3 text-gray-300"
              />

              <p className="text-sm font-medium text-gray-600">
                No departments found
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {search
                  ? "Try searching for another department."
                  : "No departments have been created yet."}
              </p>

            </div>
          )}

      </section>

    </main>
  );
}

/* =========================================================
   DESKTOP DEPARTMENT ROW
========================================================= */

function DepartmentRow({
  department,
  index,
  onEdit,
  onDelete,
  onDepartmentClick,
  deleteLoading,
}: {
  department: Department;
  index: number;
  onEdit: (
    department: Department
  ) => void;
  onDelete: (
    id: string
  ) => void;
  onDepartmentClick: (
    id: string
  ) => void;
  deleteLoading: string | null;
}) {
  return (
    <div
      onClick={() =>
        onDepartmentClick(
          department.id
        )
      }
      className="
        flex
        cursor-pointer
        items-center
        justify-between
        border-b
        border-gray-100
        px-5
        py-4
        transition
        hover:bg-gray-50
        last:border-b-0
      "
    >

      {/* LEFT */}

      <div className="flex items-center gap-3">

        <DepartmentIcon
          index={index}
        />

        <div>

          <p className="text-sm font-medium text-gray-900">
            {department.name}
          </p>

          <p className="mt-0.5 text-xs text-gray-400">
            Department
          </p>

        </div>

      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-6">

        {/* EMPLOYEES */}

        <div className="flex items-center gap-2">

          <Users
            size={16}
            className="text-gray-400"
          />

          <span className="text-sm font-medium text-gray-700">
            {department.employees}
          </span>

          <span className="text-xs text-gray-400">
            Employees
          </span>

        </div>

        {/* EDIT */}

        <button
          onClick={(event) => {
            event.stopPropagation();
            onEdit(department);
          }}
          className="
            flex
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
          title="Edit department"
        >
          <Pencil size={15} />
        </button>

        {/* DELETE */}

        <button
          onClick={(event) => {
            event.stopPropagation();
            onDelete(department.id);
          }}
          disabled={
            deleteLoading ===
            department.id
          }
          className="
            flex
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
            disabled:opacity-50
          "
          title="Delete department"
        >
          {deleteLoading ===
          department.id ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
          ) : (
            <Trash2 size={15} />
          )}
        </button>

      </div>

    </div>
  );
}

/* =========================================================
   MOBILE CARD
========================================================= */

function DepartmentMobileCard({
  department,
  index,
  onEdit,
  onDelete,
  onDepartmentClick,
  deleteLoading,
}: {
  department: Department;
  index: number;
  onEdit: (
    department: Department
  ) => void;
  onDelete: (
    id: string
  ) => void;
  onDepartmentClick: (
    id: string
  ) => void;
  deleteLoading: string | null;
}) {
  return (
    <div
      onClick={() =>
        onDepartmentClick(
          department.id
        )
      }
      className="
        cursor-pointer
        p-4
        transition
        hover:bg-gray-50
      "
    >

      {/* TOP */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <DepartmentIcon
            index={index}
          />

          <div>

            <p className="text-sm font-medium text-gray-900">
              {department.name}
            </p>

            <p className="mt-0.5 text-xs text-gray-400">
              Department
            </p>

          </div>

        </div>

      </div>

      {/* EMPLOYEE COUNT */}

      <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-3">

        <div className="flex items-center gap-2">

          <Users
            size={16}
            className="text-gray-400"
          />

          <span className="text-xs text-gray-500">
            Employees
          </span>

        </div>

        <span className="text-sm font-semibold text-gray-900">
          {department.employees}
        </span>

      </div>

      {/* ACTIONS */}

      <div className="mt-3 flex justify-end gap-2">

        {/* EDIT */}

        <button
          onClick={(event) => {
            event.stopPropagation();
            onEdit(department);
          }}
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            border
            border-blue-100
            text-blue-600
          "
          title="Edit department"
        >
          <Pencil size={14} />
        </button>

        {/* DELETE */}

        <button
          onClick={(event) => {
            event.stopPropagation();
            onDelete(department.id);
          }}
          disabled={
            deleteLoading ===
            department.id
          }
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-lg
            border
            border-red-100
            text-red-500
            disabled:opacity-50
          "
          title="Delete department"
        >
          {deleteLoading ===
          department.id ? (
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
          ) : (
            <Trash2 size={14} />
          )}
        </button>

      </div>

    </div>
  );
}

/* =========================================================
   DEPARTMENT ICON
========================================================= */

function DepartmentIcon({
  index,
}: {
  index: number;
}) {
  const colors = [
    "bg-blue-50 text-blue-600",
    "bg-purple-50 text-purple-600",
    "bg-green-50 text-green-600",
    "bg-orange-50 text-orange-600",
    "bg-pink-50 text-pink-600",
    "bg-cyan-50 text-cyan-600",
  ];

  return (
    <div
      className={`
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-full
        ${colors[index % colors.length]}
      `}
    >
      <Building2 size={18} />
    </div>
  );
}
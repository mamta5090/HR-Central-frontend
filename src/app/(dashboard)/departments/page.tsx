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
import axios from "axios";

/* =========================================================
   TYPES
========================================================= */

type Department = {
  id: string;
  name: string;
  employees: number;
};

/* =========================================================
   STATIC DATA
========================================================= */

const departmentData: Department[] = [
  {
    id: "1",
    name: "Engineering",
    employees: 25,
  },
  {
    id: "2",
    name: "HR",
    employees: 8,
  },
  {
    id: "3",
    name: "Finance",
    employees: 6,
  },
  {
    id: "4",
    name: "Marketing",
    employees: 10,
  },
];

/* =========================================================
   PAGE
========================================================= */

export default function DepartmentsPage() {
  const router = useRouter();

  const [departments, setDepartments] =
    useState<Department[]>(departmentData);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  /* =======================================================
     FETCH DEPARTMENTS
  ======================================================= */

  useEffect(() => {
    const fetchAllDepartments = async () => {
      try {
        setLoading(true);

        const result = await axios.get(
          "http://localhost:5000/api/departments/"
        );

        console.log("Department API response:", result.data);

        /*
          Backend response can be:

          [
            {
              id: 1,
              name: "Engineering"
            }
          ]

          OR

          {
            departments: [...]
          }

          OR

          {
            data: [...]
          }
        */

        let apiDepartments: any[] = [];

        if (Array.isArray(result.data)) {
          apiDepartments = result.data;
        } else if (
          result.data &&
          Array.isArray(result.data.departments)
        ) {
          apiDepartments = result.data.departments;
        } else if (
          result.data &&
          Array.isArray(result.data.data)
        ) {
          apiDepartments = result.data.data;
        }

        /*
          Employee count is currently static.
          Later this can come from Employee table/backend.
        */

        const employeeCounts: Record<string, number> = {
          Engineering: 25,
          HR: 8,
          Finance: 6,
          Marketing: 10,
        };

        if (apiDepartments.length > 0) {
            const formattedDepartments: Department[] =
              apiDepartments.map((department) => ({
                id: String(department.id),
                name: department.name || "Unnamed Department",
                employees:
                  employeeCounts[department.name] ?? 0,
              }));

          setDepartments(formattedDepartments);
        }
      } catch (error) {
        console.error(
          "Error fetching departments:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAllDepartments();
  }, []);

  /* =======================================================
     SEARCH
  ======================================================= */

  const filteredDepartments = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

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

  const totalEmployees = departments.reduce(
    (total, department) =>
      total + department.employees,
    0
  );

  /* =======================================================
     ADD DEPARTMENT
  ======================================================= */

  const handleAddDepartment = () => {
    router.push("/departments/add");
  };

  /* =======================================================
     EDIT DEPARTMENT
  ======================================================= */

  const handleEdit = (department: Department) => {
    router.push(
      `/departments/edit/${department.id}`
    );
  };

  /* =======================================================
     DELETE DEPARTMENT
  ======================================================= */

const handleDelete = async (id: string) => {
  const department = departments.find(
    (item) => item.id === id
  );

  if (!department) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete ${department.name}?`
  );

  if (!confirmed) return;

  try {
    await axios.delete(
      `http://localhost:5000/api/departments/${id}`
    );

    setDepartments((prev) =>
      prev.filter(
        (department) => department.id !== id
      )
    );

    alert("Department deleted successfully.");
  } catch (error) {
    console.error(
      "Error deleting department:",
      error
    );

    alert("Failed to delete department.");
  }
};

  return (
    <main className="w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <span>Dashboard</span>
            <ChevronRight size={14} className="text-gray-300" />
            <span className="font-medium text-[#2563eb]">Departments</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Departments
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your company departments
          </p>
        </div>

        <button
          onClick={handleAddDepartment}
          className="
            flex w-fit items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2.5
            text-sm font-medium text-white transition hover:bg-[#1d4ed8]
          "
        >
          <Plus size={17} />
          Add Department
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Departments</p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {departments.length}
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-400">All departments</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Users size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Employees</p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {totalEmployees}
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-400">Across all departments</p>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Departments</h2>
            <p className="mt-1 text-xs text-gray-400">
              View all departments and employee count
            </p>
          </div>

          <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-gray-200 px-3 sm:w-[260px]">
            <Search size={16} className="shrink-0 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search department..."
              className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {loading && (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-gray-400">Loading departments...</p>
          </div>
        )}

        {!loading && (
          <div className="hidden md:block">
            {filteredDepartments.map((department, index) => (
              <DepartmentRow
                key={department.id}
                department={department}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {!loading && (
          <div className="divide-y divide-gray-100 md:hidden">
            {filteredDepartments.map((department, index) => (
              <DepartmentMobileCard
                key={department.id}
                department={department}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {!loading && filteredDepartments.length === 0 && (
          <div className="px-5 py-14 text-center">
            <Building2 size={32} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-600">No departments found</p>
            <p className="mt-1 text-xs text-gray-400">
              Try searching for another department.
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
}: {
  department: Department;
  index: number;
  onEdit: (department: Department) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();

  const handleDepartmentClick = () => {
    router.push(`/departments/${department.id}/employees`);
  };

  return (

    <div
      onClick={handleDepartmentClick}
      className="
        flex
        items-center
        justify-between
        border-b
        border-gray-100
        px-5
        py-4
        last:border-b-0
        transition
        hover:bg-gray-50
        cursor-pointer
      "
    >

      {/* LEFT */}

      <div className="flex items-center gap-3">

        <DepartmentIcon
          name={department.name}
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
          onClick={() => onEdit(department)}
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
          onClick={() =>
            onDelete(department.id)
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
          "
          title="Delete department"
        >
          <Trash2 size={15} />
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
}: {
  department: Department;
  index: number;
  onEdit: (department: Department) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();

  const handleDepartmentClick = () => {
    router.push(`/departments/${department.id}/employees`);
  };

  return (

    <div onClick={handleDepartmentClick} className="p-4 cursor-pointer hover:bg-gray-50 transition">

      {/* TOP */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <DepartmentIcon
            name={department.name}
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

      <div
        className="
          mt-4
          flex
          items-center
          justify-between
          rounded-lg
          bg-gray-50
          px-3
          py-3
        "
      >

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

        <button
          onClick={() => onEdit(department)}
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
        >
          <Pencil size={14} />
        </button>

        <button
          onClick={() =>
            onDelete(department.id)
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
          "
        >
          <Trash2 size={14} />
        </button>

      </div>

    </div>
  );
}


/* =========================================================
   DEPARTMENT ICON
========================================================= */

function DepartmentIcon({
  name,
  index,
}: {
  name: string;
  index: number;
}) {

  const colors = [
    "bg-blue-50 text-blue-600",
    "bg-purple-50 text-purple-600",
    "bg-green-50 text-green-600",
    "bg-orange-50 text-orange-600",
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
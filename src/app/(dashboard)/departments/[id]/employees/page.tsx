"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Building2,
  Users,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

import { api } from "../../../../../lib/axios";
import { useDesignations } from "@/hooks/useDesignations";

/* =========================================================
   TYPES
========================================================= */

type DepartmentApiResponse = {
  id: string | number;
  name?: string;
  employeeCount?: number;
  employees?: number;
};

type Department = {
  id: string;
  name: string;
  employees: number;
};

type EmployeeApiResponse = {
  id: string | number;
  name?: string;
  email?: string;
  role?: string;
  designation?: {
    id?: string | number;
    name?: string;
  };
  designationId?: string | number | null;
  position?: string;
  status?: boolean;
};

type Employee = {
  id: string;
  name: string;
  designation: string;
  email: string;
  status: boolean;
};

/* =========================================================
   PAGE
========================================================= */

export default function DepartmentEmployeesPage() {
  const router = useRouter();
  const params = useParams();

  const departmentId = String(params.id);

  /* =======================================================
     STATE
  ======================================================= */

  const [department, setDepartment] =
    useState<Department | null>(null);

  const [employees, setEmployees] =
    useState<Employee[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =======================================================
     GET DESIGNATIONS
  ======================================================= */

  const {
    data: designations = [],
    isLoading: designationLoading,
    isError: designationError,
  } = useDesignations();

  /* =======================================================
     DESIGNATION MAP
  ======================================================= */

  const designationMap = useMemo(() => {
    const map = new Map<string, string>();

    designations.forEach((designation) => {
      map.set(
        String(designation.id),
        designation.name
      );
    });

    return map;
  }, [designations]);

  /* =======================================================
     FETCH DEPARTMENT + EMPLOYEES
  ======================================================= */

  useEffect(() => {
    if (!departmentId) return;

    const fetchDepartmentData = async () => {
      try {
        setLoading(true);
        setError("");

        /* ===============================================
           GET DEPARTMENT
        =============================================== */

        const deptResponse = await api.get(
          `/departments/get-department/${departmentId}`
        );

        console.log(
          "Department response:",
          deptResponse.data
        );

        let deptData =
          deptResponse.data;

        if (deptData.department) {
          deptData =
            deptData.department;
        }

        setDepartment({
          id: String(
            deptData.id || departmentId
          ),

          name:
            deptData.name ||
            "Unknown Department",

          employees:
            deptData.employeeCount ??
            deptData.employees ??
            0,
        });

        /* ===============================================
           GET EMPLOYEES
        =============================================== */

        const empResponse = await api.get(
          `/departments/${departmentId}/employees`
        );

        console.log(
          "Employees response:",
          empResponse.data
        );

        let employeeData: EmployeeApiResponse[] =
          [];

        if (
          Array.isArray(
            empResponse.data
          )
        ) {
          employeeData =
            empResponse.data;
        } else if (
          Array.isArray(
            empResponse.data?.employees
          )
        ) {
          employeeData =
            empResponse.data.employees;
        }

        /* ===============================================
           FORMAT EMPLOYEES
        =============================================== */

        const formattedEmployees: Employee[] =
          employeeData.map(
            (employee) => {
              let designationName =
                "Employee";

              /*
               * If API already returns:
               *
               * designation: {
               *   id: "...",
               *   name: "HR"
               * }
               */

              if (
                employee.designation?.name
              ) {
                designationName =
                  employee.designation.name;
              }

              /*
               * Otherwise use designationId
               * and our designation hook.
               */

              else if (
                employee.designationId
              ) {
                designationName =
                  designationMap.get(
                    String(
                      employee.designationId
                    )
                  ) || "Employee";
              }

              /*
               * Fallback to position
               */

              else if (
                employee.position
              ) {
                designationName =
                  employee.position;
              }

              /*
               * Last fallback to role
               */

              else if (
                employee.role
              ) {
                designationName =
                  employee.role;
              }

              return {
                id: String(
                  employee.id
                ),

                name:
                  employee.name ||
                  "Unknown Employee",

                designation:
                  designationName,

                email:
                  employee.email || "",

                status:
                  employee.status ??
                  true,
              };
            }
          );

        setEmployees(
          formattedEmployees
        );

      } catch (error) {
        console.error(
          "Error fetching department data:",
          error
        );

        setError(
          "Failed to load department data."
        );

        setDepartment({
          id: departmentId,
          name: "Unknown Department",
          employees: 0,
        });

        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartmentData();
  }, [
    departmentId,
    designationMap,
  ]);

  /* =======================================================
     BACK
  ======================================================= */

  const handleBack = () => {
    router.push("/departments");
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (
    loading ||
    designationLoading
  ) {
    return (
      <main className="min-h-screen w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#2563eb]" />

            <p className="text-sm text-gray-400">
              Loading department data...
            </p>
          </div>
        </div>
      </main>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (designationError) {
    console.error(
      "Failed to fetch designations"
    );
  }

  /* =======================================================
     TOTAL EMPLOYEES
  ======================================================= */

  const totalEmployees =
    employees.length;

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="min-h-screen w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">
      <div className="mx-auto w-full max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>

            {/* ================= BREADCRUMB ================= */}

            <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">

              <button
                type="button"
                onClick={handleBack}
                className="transition hover:text-gray-600"
              >
                Dashboard
              </button>

              <ChevronRight
                size={14}
                className="text-gray-300"
              />

              <button
                type="button"
                onClick={handleBack}
                className="transition hover:text-gray-600"
              >
                Departments
              </button>

              <ChevronRight
                size={14}
                className="text-gray-300"
              />

              <span className="font-medium text-[#2563eb]">
                {department?.name ||
                  "Department"}
              </span>

            </div>

            {/* ================= TITLE ================= */}

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={handleBack}
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-gray-200
                  bg-white
                  text-gray-600
                  transition
                  hover:bg-gray-50
                "
              >
                <ArrowLeft size={18} />
              </button>

              <div>

                <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                  {department?.name ||
                    "Department"}
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  View employees in this department
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* =================================================
            STATISTICS
        ================================================= */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* ================= DEPARTMENT ================= */}

          <div className="rounded-xl border border-gray-200 bg-white p-5">

            <div className="flex items-center gap-4">

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-xl
                  bg-blue-50
                  text-blue-600
                "
              >
                <Building2 size={21} />
              </div>

              <div>

                <p className="text-xs text-gray-500">
                  Department
                </p>

                <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                  {department?.name ||
                    "N/A"}
                </h2>

              </div>

            </div>

          </div>

          {/* ================= EMPLOYEES ================= */}

          <div className="rounded-xl border border-gray-200 bg-white p-5">

            <div className="flex items-center gap-4">

              <div
                className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-xl
                  bg-green-50
                  text-green-600
                "
              >
                <Users size={21} />
              </div>

              <div>

                <p className="text-xs text-gray-500">
                  Total Employees
                </p>

                <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                  {totalEmployees}
                </h2>

              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            EMPLOYEE LIST
        ================================================= */}

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

          {/* ================= SECTION HEADER ================= */}

          <div className="border-b border-gray-100 px-5 py-4">

            <h2 className="text-base font-semibold text-gray-900">
              Employees
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              All employees in{" "}
              {department?.name ||
                "this department"}
            </p>

          </div>

          {/* ================= EMPTY ================= */}

          {employees.length === 0 ? (

            <div className="px-5 py-14 text-center">

              <Users
                size={32}
                className="mx-auto mb-3 text-gray-300"
              />

              <p className="text-sm font-medium text-gray-600">
                No employees found
              </p>

              <p className="mt-1 text-xs text-gray-400">
                This department has no employees yet.
              </p>

            </div>

          ) : (

            /* ================= LIST ================= */

            <div className="divide-y divide-gray-100">

              {employees.map(
                (employee) => (

                  <div
                    key={employee.id}
                    className="
                      flex
                      flex-col
                      gap-3
                      px-5
                      py-4
                      transition
                      hover:bg-gray-50
                      sm:flex-row
                      sm:items-center
                      sm:justify-between
                    "
                  >

                    {/* ================= EMPLOYEE INFO ================= */}

                    <div className="flex items-center gap-3">

                      <div
                        className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-full
                          bg-blue-50
                          text-blue-600
                        "
                      >
                        <Users size={18} />
                      </div>

                      <div>

                        <p className="text-sm font-medium text-gray-900">
                          {employee.name}
                        </p>

                        <p className="mt-0.5 text-xs text-gray-400">
                          {employee.designation}
                        </p>

                      </div>

                    </div>

                    {/* ================= EMAIL + STATUS ================= */}

                    <div className="flex items-center gap-4 sm:justify-end">

                      {employee.email && (
                        <span className="truncate text-xs text-gray-500">
                          {employee.email}
                        </span>
                      )}

                      <span
                        className={`
                          rounded-full
                          px-2.5
                          py-1
                          text-[11px]
                          font-medium
                          ${
                            employee.status
                              ? "bg-green-50 text-green-600"
                              : "bg-red-50 text-red-600"
                          }
                        `}
                      >
                        {employee.status
                          ? "Active"
                          : "Inactive"}
                      </span>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

      </div>
    </main>
  );
}
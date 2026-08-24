"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Building2,
  Users,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";
import {api} from '../../../../../lib/axios'
import { useDesignation } from "@/hooks/useDesignations";
type Employee = {
  id: string;
  name: string;
  position: string;
  email: string;
};

type Department = {
  id: string;
  name: string;
  employees: number;
};

export default function DepartmentEmployeesPage() {
  const router = useRouter();
  const params = useParams();
  const departmentId = params.id as string;

  const [department, setDepartment] = useState<Department | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDepartmentData = async () => {
      try {
        setLoading(true);

        // Fetch department info
       const deptResponse = await api.get(
  `/departments/get-department/${departmentId}`
);

        let deptData = deptResponse.data;
        if (deptData.department) {
          deptData = deptData.department;
        }

        setDepartment({
          id: String(deptData.id || departmentId),
          name: deptData.name || "Unknown Department",
          employees: deptData.employees || 0,
        });

        // Fetch employees for this department
        try {
          const empResponse = await api.get(
            `/departments/${departmentId}/employees`
          );

          let empData = empResponse.data;
          if (Array.isArray(empData)) {
            setEmployees(
              empData.map((emp: any) => ({
                id: String(emp.id),
                name: emp.name || "Unknown",
                position: emp.position || emp.role || "Employee",
                email: emp.email || "",
              }))
            );
          } else if (empData && Array.isArray(empData.employees)) {
            setEmployees(
              empData.employees.map((emp: any) => ({
                id: String(emp.id),
                name: emp.name || "Unknown",
                position: emp.position || emp.role || "Employee",
                email: emp.email || "",
              }))
            );
          }
        } catch {
          // Employees endpoint might not exist yet
          setEmployees([]);
        }
      } catch (error) {
        console.error("Error fetching department:", error);
        setDepartment({
          id: departmentId,
          name: "Unknown Department",
          employees: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    if (departmentId) {
      fetchDepartmentData();
    }
  }, [departmentId]);

  const handleBack = () => {
    router.push("/departments");
  };


  const {
    data:designation=[]
    isLoading:designationLoading,
    isError:designationError,
  }=useDesignation()

  if (loading) {
    return (
      <main className="w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">
        <div className="py-10 text-center">
          <p className="text-sm text-gray-400">Loading department data...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-[#f8fafc] p-5 sm:p-7 lg:p-8">

      {/* HEADER */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>

          {/* BREADCRUMB */}
          <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
            <button
              onClick={handleBack}
              className="hover:text-gray-600 transition"
            >
              Dashboard
            </button>
            <ChevronRight size={14} className="text-gray-300" />
            <button
              onClick={handleBack}
              className="hover:text-gray-600 transition"
            >
              Departments
            </button>
            <ChevronRight size={14} className="text-gray-300" />
            <span className="font-medium text-[#2563eb]">
              {department?.name || "Department"}
            </span>
          </div>

          {/* TITLE */}
          <div className="flex items-center gap-3">
            <button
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
                {department?.name || "Department"}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                View employees in this department
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <p className="text-xs text-gray-500">Department</p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {department?.name || "N/A"}
              </h2>
            </div>
          </div>
        </div>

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
              <p className="text-xs text-gray-500">Total Employees</p>
              <h2 className="mt-1 text-2xl font-semibold text-gray-900">
                {employees.length || department?.employees || 0}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* EMPLOYEE LIST */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">Employees</h2>
          <p className="mt-1 text-xs text-gray-400">
            All employees in {department?.name || "this department"}
          </p>
        </div>

        {employees.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Users size={32} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-600">
              No employees found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              This department has no employees yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-10
                      w-10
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
                      {employee.position}
                    </p>
                  </div>
                </div>
                {employee.email && (
                  <span className="text-xs text-gray-500">{employee.email}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

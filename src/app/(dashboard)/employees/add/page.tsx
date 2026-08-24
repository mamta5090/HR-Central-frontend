"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserPlus,
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
} from "lucide-react";

import { useDesignations } from "@/hooks/useDesignations";
import { useCreateEmployee } from "@/hooks/useEmployees";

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

export default function AddEmployeePage() {
  const router = useRouter();

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    departmentId: "",
    designationId: "",
    joiningDate: "",
    location: "",
    employmentType: "FULL_TIME",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* =======================================================
     DEPARTMENT STATE
  ======================================================= */

  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);

  /* =======================================================
     TANSTACK MUTATION
  ======================================================= */

  const createEmployeeMutation = useCreateEmployee();

  /* =======================================================
     DESIGNATIONS
  ======================================================= */

  const {
    data: designations = [],
    isLoading: designationLoading,
    isError: designationError,
  } = useDesignations();

  /* =======================================================
     HANDLE INPUT CHANGE
  ======================================================= */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =======================================================
     FETCH DEPARTMENTS
  ======================================================= */

  useEffect(() => {
    fetchAllDepartments();
  }, []);

  const fetchAllDepartments = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/departments"
      );

      const data = await response.json();

      console.log("Departments:", data);

      if (data.success) {
        const formattedDepartments: Department[] =
          data.departments.map(
            (department: DepartmentApiResponse) => ({
              id: String(department.id),
              name:
                department.name?.trim() ||
                "Unnamed Department",
              employees:
                department.employeeCount ??
                department.employees ??
                0,
            })
          );

        setDepartments(formattedDepartments);
      } else {
        setDepartments([]);
        setError(
          data.message ||
            "Failed to load departments."
        );
      }
    } catch (error) {
      console.error(
        "Error fetching departments:",
        error
      );

      setDepartments([]);
      setError("Failed to load departments.");
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    /* -----------------------------------------------
       VALIDATION
    ------------------------------------------------ */

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.departmentId ||
      !formData.designationId ||
      !formData.joiningDate
    ) {
      setError(
        "Please fill all required fields."
      );
      return;
    }

    /* -----------------------------------------------
       CREATE EMPLOYEE
    ------------------------------------------------ */

    createEmployeeMutation.mutate(
      {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,

        email: formData.email
          .trim()
          .toLowerCase(),

        /*
         * Don't send loginId from frontend if your
         * backend generates it automatically.
         */

        phone: formData.phone.trim(),

        departmentId:
          formData.departmentId,

        designationId:
          formData.designationId,

        joiningDate:
          formData.joiningDate,

        location:
          formData.location.trim() || null,

        employmentType:
          formData.employmentType || null,
      },

      {
        onSuccess: (data) => {
          console.log(
            "Employee created:",
            data
          );

          setSuccess(
            "Employee created successfully!"
          );

          setTimeout(() => {
            router.push(
              "/admin/employees"
            );
          }, 1500);
        },

        onError: (error: any) => {
          console.error(
            "Create employee error:",
            error?.response?.data ||
              error
          );

          setError(
            error?.response?.data?.message ||
              "Failed to create employee."
          );
        },
      }
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">

        {/* ================= HEADER ================= */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/admin/employees"
                )
              }
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-100"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Add Employee
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Add a new employee to your
                organization
              </p>
            </div>

          </div>

        </div>

        {/* ================= FORM CARD ================= */}

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* Card Header */}

          <div className="border-b border-gray-200 px-6 py-5">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0BA5F5]/10 text-[#0BA5F5]">
                <UserPlus size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">
                  Employee Information
                </h2>

                <p className="text-sm text-gray-500">
                  Enter the employee&apos;s
                  basic information
                </p>
              </div>

            </div>

          </div>

          {/* ================= FORM ================= */}

          <form onSubmit={handleSubmit}>

            <div className="p-6">

              {/* ================= PERSONAL ================= */}

              <div className="mb-8">

                <div className="mb-5">

                  <h3 className="text-base font-semibold text-gray-900">
                    Personal Information
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Basic details of the employee
                  </p>

                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  {/* First Name */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      First Name
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <User
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        name="firstName"
                        value={
                          formData.firstName
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="Enter first name"
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      />

                    </div>

                  </div>

                  {/* Last Name */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Last Name
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="lastName"
                      value={
                        formData.lastName
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter last name"
                      className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    />

                  </div>

                  {/* Email */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Email Address
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Mail
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="email"
                        name="email"
                        value={
                          formData.email
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="employee@company.com"
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      />

                    </div>

                  </div>

                  {/* Phone */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Phone Number
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Phone
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={
                          formData.phone
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="+91 98765 43210"
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      />

                    </div>

                  </div>

                </div>

              </div>

              {/* ================= EMPLOYMENT ================= */}

              <div className="mb-8 border-t border-gray-100 pt-8">

                <div className="mb-5">

                  <h3 className="text-base font-semibold text-gray-900">
                    Employment Information
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Assign department and
                    designation
                  </p>

                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  {/* Department */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Department
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Building2
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <select
                        name="departmentId"
                        value={
                          formData.departmentId
                        }
                        onChange={
                          handleChange
                        }
                        disabled={loading}
                        className="h-11 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      >
                        <option value="">
                          {loading
                            ? "Loading departments..."
                            : "Select department"}
                        </option>

                        {departments.map(
                          (department) => (
                            <option
                              key={
                                department.id
                              }
                              value={
                                department.id
                              }
                            >
                              {
                                department.name
                              }
                            </option>
                          )
                        )}
                      </select>

                    </div>

                  </div>

                  {/* Designation */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Designation
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Briefcase
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <select
                        name="designationId"
                        value={
                          formData.designationId
                        }
                        onChange={
                          handleChange
                        }
                        disabled={
                          designationLoading
                        }
                        className="h-11 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      >
                        <option value="">
                          {designationLoading
                            ? "Loading designations..."
                            : designationError
                            ? "Failed to load designations"
                            : "Select designation"}
                        </option>

                        {designations.map(
                          (designation) => (
                            <option
                              key={
                                designation.id
                              }
                              value={
                                designation.id
                              }
                            >
                              {
                                designation.name
                              }
                            </option>
                          )
                        )}
                      </select>

                    </div>

                  </div>

                  {/* Joining Date */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Joining Date
                      <span className="text-red-500">
                        {" "}
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Calendar
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="date"
                        name="joiningDate"
                        value={
                          formData.joiningDate
                        }
                        onChange={
                          handleChange
                        }
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                      />

                    </div>

                  </div>

                  {/* Employment Type */}

                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Employment Type
                    </label>

                    <select
                      name="employmentType"
                      value={
                        formData.employmentType
                      }
                      onChange={
                        handleChange
                      }
                      className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                    >
                      <option value="FULL_TIME">
                        Full Time
                      </option>

                      <option value="PART_TIME">
                        Part Time
                      </option>

                      <option value="CONTRACT">
                        Contract
                      </option>

                      <option value="INTERN">
                        Intern
                      </option>
                    </select>

                  </div>

                </div>

              </div>

              {/* ================= MESSAGES ================= */}

              {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  ✓ {success}
                </div>
              )}

            </div>

            {/* ================= FOOTER ================= */}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/admin/employees"
                  )
                }
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  createEmployeeMutation.isPending
                }
                className="rounded-lg bg-[#0BA5F5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {createEmployeeMutation.isPending
                  ? "Creating..."
                  : "Add Employee"}
              </button>

            </div>

          </form>

        </div>

      </div>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/axios";

const departmentSchema = z.object({
  name: z
    .string()
    .min(2, "Department name must be at least 2 characters")
    .max(100, "Department name is too long"),

  description: z
    .string()
    .max(500, "Description is too long")
    .optional(),

  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type DepartmentFormData = z.infer<typeof departmentSchema>;



interface Department {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
}

export default function EditDepartmentPage() {
  const router = useRouter();
  const params = useParams();

  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "ACTIVE",
    },
  });

  // Get department details
  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/departments/get-department/${id}`
        );
        console.log("Frontend department ID:", id);

        let deptData = response.data;
        if (deptData.department) {
          deptData = deptData.department;
        }

        reset({
          name: deptData.name,
          description: deptData.description || "",
          status: deptData.status || "ACTIVE",
        });
      } catch (error: any) {
        console.error("Fetch department error:", error);

        setError(
          error?.response?.data?.message ||
            "Failed to load department"
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchDepartment();
    }
  }, [id, reset]);

  // Update department
  const onSubmit = async (data: DepartmentFormData) => {
    try {
      setSubmitLoading(true);
      setError("");

    const response = await api.put(`/departments/${id}`, {
  name: data.name,
  description: data.description || null,
  status: data.status,
});

      if (response.data.success) {
        router.push("/admin/departments");
      }
    } catch (error: any) {
      console.error("Update department error:", error);

      setError(
        error?.response?.data?.message ||
          "Failed to update department"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <main className="w-full bg-slate-50/50 p-5 sm:p-7 lg:p-8">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#420102]" />
            <p className="text-sm text-gray-500">
              Loading department...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-slate-50/50 p-5 sm:p-7 lg:p-8">
      <div className="mx-auto max-w-8xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Department
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Update department information
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/admin/departments")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            ← Back
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Form Card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)}>

            {/* Department Name */}
            <div className="mb-6">
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Department Name
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="name"
                type="text"
                placeholder="Enter department name"
                {...register("name")}
                className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 ${
                  errors.name
                    ? "border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-gray-300 focus:border-[#420102] focus:ring-2 focus:ring-[#420102]/10"
                }`}
              />

              {errors.name && (
                <p className="mt-1.5 text-xs text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="mb-6">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Description
              </label>

              <textarea
                id="description"
                rows={5}
                placeholder="Enter department description"
                {...register("description")}
                className={`w-full resize-none rounded-lg border px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 ${
                  errors.description
                    ? "border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-gray-300 focus:border-[#420102] focus:ring-2 focus:ring-[#420102]/10"
                }`}
              />

              {errors.description && (
                <p className="mt-1.5 text-xs text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Status */}
            <div className="mb-8">
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Status
                <span className="ml-1 text-red-500">*</span>
              </label>

              <select
                id="status"
                {...register("status")}
                className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#420102] focus:ring-2 focus:ring-[#420102]/10"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              {errors.status && (
                <p className="mt-1.5 text-xs text-red-500">
                  {errors.status.message}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.push("/admin/departments")}
                disabled={submitLoading}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitLoading}
                className="rounded-lg bg-[#420102] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5b0809] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitLoading ? "Updating..." : "Update Department"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </main>
  );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { api } from "@/lib/axios";
import {
  ArrowLeft,
  Building2,
  Save,
} from "lucide-react";
import { useDesignation } from "@/hooks/useDesignations";

export default function AddDepartmentPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Department name is required");
      return;
    }

    try {
      setLoading(true);

      const result = await api.post(
        `/departments/`,
        {
          name: name.trim(),
          description: description.trim(),
        }
      );

      console.log("Department created:", result.data);

      setSuccess("Department created successfully!");

      setName("");
      setDescription("");

      // Go back to department list after 1 second
      setTimeout(() => {
        router.push("/admin/departments");
      }, 1000);

    } catch (error: any) {
      console.error("Create department error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to create department"
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-50/50 p-5 md:p-8">

      {/* HEADER */}

      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => router.push("/admin/departments")}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Add Department
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create a new department for your organization
          </p>
        </div>
      </div>

      {/* FORM CARD */}

      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* CARD HEADER */}

        <div className="border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Department Information
              </h2>

              <p className="text-xs text-gray-500">
                Enter the basic details of the department
              </p>
            </div>

          </div>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="p-6"
        >

          {/* ERROR */}

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {success && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
              {success}
            </div>
          )}

          {/* DEPARTMENT NAME */}

          <div className="mb-5">

            <label
              htmlFor="departmentName"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Department Name
              <span className="ml-1 text-red-500">*</span>
            </label>

            <input
              id="departmentName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Human Resources"
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

          {/* DESCRIPTION */}

          <div className="mb-6">

            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter department description..."
              rows={5}
              className="w-full resize-none rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-gray-400">
              Briefly describe the responsibilities of this department.
            </p>

          </div>

          {/* BUTTONS */}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">

            <button
              type="button"
              onClick={() => router.push("/admin/departments")}
              className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />

              {loading ? "Creating..." : "Create Department"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}
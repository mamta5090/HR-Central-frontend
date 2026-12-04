"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { api } from "@/lib/axios";

type Employee = {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
};

type UsersResponse = {
  users: Employee[];
};

type UserResponse = {
  user: Employee;
};

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      (error.request
        ? "Unable to connect to the server. Please try again."
        : error.message)
    );
  }

  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [token, setToken] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");

    const loadEmployees = async () => {
      try {
        const response = await api.get<UsersResponse>("/users", {
          headers: storedToken
            ? { Authorization: `Bearer ${storedToken}` }
            : {},
        });

        const storedUser = localStorage.getItem("user");
        const currentUser = storedUser
          ? (JSON.parse(storedUser) as { role?: string })
          : null;

        setToken(storedToken || "");
        setIsAdmin(currentUser?.role === "ADMIN");
        setEmployees(
          response.data.users.filter((user) => user.role === "EMPLOYEE")
        );
      } catch (error) {
        if (!storedToken) {
          setErrorMessage("Log in to view the employee directory.");
        } else if (error instanceof SyntaxError) {
          setErrorMessage(
            "Your sign-in details are invalid. Please log in again."
          );
        } else {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        setLoading(false);
      }
    };

    void loadEmployees();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const response = await api.post<UserResponse>(
        "/users",
        { name, email, password },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEmployees((currentEmployees) => [
        response.data.user,
        ...currentEmployees,
      ]);
      setName("");
      setEmail("");
      setPassword("");
      setSuccessMessage("Employee added successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 p-5 sm:p-7 lg:p-8">
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h1 className="text-lg font-semibold">Employee Directory</h1>
          <p className="mt-1 text-sm text-gray-500">
            Add employees and manage their account access.
          </p>
        </div>
      </section>

      {isAdmin && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-base font-semibold">Add an employee</h2>
          <form
            onSubmit={handleSubmit}
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="text-sm font-medium text-gray-700">
              Full name
              <input
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500"
                placeholder="Employee name"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500"
                placeholder="employee@company.com"
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Initial password
              <input
                required
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500"
                placeholder="At least 8 characters"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Adding..." : "Add employee"}
              </button>
            </div>
          </form>
        </section>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-semibold">Employees</h2>
        </div>

        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-gray-500">
            Loading employees...
          </p>
        ) : employees.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-gray-500">
            No employees found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {employee.name}
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {employee.email}
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {employee.isActive ? "Active" : "Inactive"}
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {new Date(employee.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

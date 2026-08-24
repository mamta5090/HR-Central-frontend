"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function ForgetPasswordPage() {
  const router = useRouter();

  const [loginId, setLoginId] = useState("");
  const [loading, setLoading] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!loginId.trim()) {
      setErrorMessage("Please enter your Login ID.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        {
          loginId: loginId.trim(),
        }
      );

      setSuccessMessage(
        response.data.message ||
          "If your account exists, a password reset link has been sent to your email."
      );

      setLoginId("");
    } catch (error: any) {
      console.error("Forgot password error:", error);

      setErrorMessage(
        error?.response?.data?.message ||
          "Unable to process your request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white px-4 py-10">
      {/* HEADER */}

      <header className="mx-auto max-w-7xl">
        <div className="flex items-center">
          {/* Logo */}

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0BA5F5] shadow-md">
              <span className="text-lg font-bold text-white">
                H
              </span>
            </div>

            <div>
              <h1 className="text-lg font-bold leading-none text-gray-900">
                HRM
              </h1>

              <p className="mt-1 text-[8px] uppercase tracking-[0.15em] text-gray-500">
                Human Resource Management
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}

      <section className="flex min-h-[calc(100vh-100px)] items-center justify-center">
        <div className="w-full max-w-md">
          {/* CARD */}

          <div className="rounded-[26px] border border-gray-100 bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.08)] sm:p-9">

            {/* BACK */}

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mb-7 flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#0BA5F5]"
            >
              <span>←</span>
              Back to login
            </button>

            {/* ICON */}

            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0BA5F5]/10">
              <svg
                className="h-6 w-6 text-[#0BA5F5]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-7a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2zm3-9V7a3 3 0 116 0v3"
                />
              </svg>
            </div>

            {/* HEADING */}

            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Forgot your password?
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Enter your Login ID and we'll send a password
              reset link to your registered email address.
            </p>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-5"
            >
              <div>
                <label
                  htmlFor="loginId"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Login ID
                </label>

                <input
                  id="loginId"
                  type="text"
                  value={loginId}
                  onChange={(e) =>
                    setLoginId(e.target.value)
                  }
                  placeholder="Enter your Login ID"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#0BA5F5] focus:bg-white focus:ring-4 focus:ring-[#0BA5F5]/10"
                />
              </div>

              {/* SUCCESS */}

              {successMessage && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  {successMessage}
                </div>
              )}

              {/* ERROR */}

              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {errorMessage}
                </div>
              )}

              {/* BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-full bg-[#0BA5F5] text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Sending..."
                  : "Send Reset Link"}
              </button>
            </form>

            {/* INFO */}

            <p className="mt-6 text-center text-xs text-gray-400">
              The reset link will be sent to your registered
              employee email address.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
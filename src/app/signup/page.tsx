"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/axios";

/* =========================================================
   VALIDATION SCHEMA
========================================================= */

const SignupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must not exceed 50 characters"),

    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),

    role: z.enum(["HR", "MANAGER", "EMPLOYEE"], {
      message: "Please select your role",
    }),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /[A-Z]/,
        "Password must contain at least one uppercase letter"
      )
      .regex(
        /[a-z]/,
        "Password must contain at least one lowercase letter"
      )
      .regex(
        /[0-9]/,
        "Password must contain at least one number"
      ),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your password"),

    terms: z
      .boolean()
      .refine(
        (value) => value === true,
        "You must accept the terms and conditions"
      ),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

type SignupForm = z.infer<typeof SignupSchema>;

/* =========================================================
   PAGE
========================================================= */

export default function SignupPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [serverError, setServerError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  /* =========================================================
     FORM
  ========================================================= */

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<SignupForm>({
    resolver: zodResolver(SignupSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  /* =========================================================
     SUBMIT
  ========================================================= */

  const onSubmit = async (data: SignupForm) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const payload = {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        role: data.role,
      };

      console.log("Signup payload:", payload);

      const response = await api.post(
        "/auth/register",
        payload
      );

      console.log(
        "Registration successful:",
        response.data
      );

      setSuccessMessage(
        "Account created successfully. Redirecting to login..."
      );

      /*
       * Do not store token here if your requirement is:
       * Signup -> Login -> Login gets token
       */

      setTimeout(() => {
        router.push("/login");
      }, 1000);

    } catch (error: any) {
      console.error(
        "Registration error:",
        error
      );

      if (error.response) {
        setServerError(
          error.response.data?.message ||
            "Registration failed."
        );
      } else if (error.request) {
        setServerError(
          "Unable to connect to server. Please make sure the backend is running."
        );
      } else {
        setServerError(
          "Something went wrong. Please try again."
        );
      }
    }
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <main className="min-h-screen bg-slate-50/50 text-black">

      {/* HEADER */}

      <header className="px-6 md:px-8 py-3">

        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <Link
            href="/login"
            className="flex items-center gap-2"
          >

            <div className="w-10 h-10 rounded-xl bg-[#0BA5F5] flex items-center justify-center shadow-md shadow-[#0BA5F5]/20">

              <span className="text-white text-lg font-bold">
                H
              </span>

            </div>

            <div>

              <h1 className="font-bold text-lg leading-none">
                HRM
              </h1>

              <p className="text-[8px] text-gray-500 tracking-[0.15em] uppercase mt-1">
                Human Resource Management
              </p>

            </div>

          </Link>

          <Link
            href="/login"
            className="
              hidden
              sm:flex
              items-center
              gap-1
              border
              border-black
              rounded-full
              px-4
              py-2
              text-xs
              font-medium
              hover:bg-black
              hover:text-white
              transition
            "
          >
            ← Back to website
          </Link>

        </div>

      </header>

      {/* CONTENT */}

      <section className="px-4 md:px-8 py-2">

        <div className="max-w-5xl mx-auto">

          <div
            className="
              grid
              lg:grid-cols-2
              rounded-[26px]
              overflow-hidden
              border
              border-gray-200
              shadow-[0_20px_60px_rgba(0,0,0,0.08)]
            "
          >

            {/* =================================================
                LEFT SIDE
            ================================================= */}

            <div
              className="
                relative
                bg-[#0BA5F5]
                p-6
                md:p-9
                flex
                flex-col
                justify-between
                overflow-hidden
                min-h-[600px]
              "
            >

              {/* Decorations */}

              <div
                className="
                  absolute
                  -top-32
                  -right-32
                  w-80
                  h-80
                  rounded-full
                  border-[60px]
                  border-white/10
                "
              />

              <div
                className="
                  absolute
                  -bottom-40
                  -left-40
                  w-[430px]
                  h-[430px]
                  rounded-full
                  border-[70px]
                  border-white/10
                "
              />

              <div
                className="
                  absolute
                  top-1/2
                  right-8
                  w-16
                  h-16
                  rounded-full
                  bg-white/10
                  blur-sm
                "
              />

              <div className="relative z-10">

                {/* Badge */}

                <div
                  className="
                    inline-flex
                    items-center
                    gap-2
                    bg-white/15
                    border
                    border-white/20
                    text-white
                    px-3
                    py-1
                    rounded-full
                    text-[10px]
                    font-semibold
                    mb-4
                  "
                >

                  <span className="w-2 h-2 bg-white rounded-full" />

                  JOIN OUR PLATFORM

                </div>

                {/* Heading */}

                <h2
                  className="
                    text-white
                    text-3xl
                    md:text-4xl
                    font-bold
                    leading-[1.05]
                    tracking-tight
                  "
                >

                  Build your

                  <br />

                  <span className="text-black">
                    team.
                  </span>{" "}

                  Grow

                  <br />

                  together.

                </h2>

                <p className="text-white/80 text-sm leading-relaxed mt-4 max-w-md">

                  Create your HRM account and bring your
                  employees, attendance, leaves and payroll
                  together in one simple platform.

                </p>

                {/* Features */}

                <div className="mt-5 space-y-2.5">

                  <Feature text="Centralized Employee Management" />

                  <Feature text="Easy Attendance & Leave Tracking" />

                  <Feature text="Simple Payroll Management" />

                  <Feature text="Performance Insights" />

                </div>

              </div>

              {/* Bottom */}

              <div className="relative z-10 mt-6">

                <div className="flex items-center gap-3">

                  <div className="flex -space-x-2">

                    <div className="w-8 h-8 rounded-full bg-white border-2 border-[#0BA5F5] flex items-center justify-center text-[10px] font-bold">
                      A
                    </div>

                    <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-[#0BA5F5] flex items-center justify-center text-[10px] font-bold">
                      R
                    </div>

                    <div className="w-8 h-8 rounded-full bg-black text-white border-2 border-[#0BA5F5] flex items-center justify-center text-[10px] font-bold">
                      S
                    </div>

                  </div>

                  <p className="text-white/80 text-xs">
                    Trusted by modern teams
                  </p>

                </div>

              </div>

            </div>

            {/* =================================================
                RIGHT SIDE
            ================================================= */}

            <div
              className="
                bg-white
                p-6
                md:p-9
                flex
                items-center
                justify-center
              "
            >

              <div className="w-full max-w-md">

                {/* Heading */}

                <div className="mb-4">

                  <div
                    className="
                      w-10
                      h-10
                      rounded-xl
                      bg-[#0BA5F5]/10
                      flex
                      items-center
                      justify-center
                      mb-3
                    "
                  >

                    <svg
                      className="w-5 h-5 text-[#0BA5F5]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >

                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M18 9a3 3 0 11-6 0 3 3 0 016 0zM4 21a7 7 0 0114 0M19 8v6M22 11h-6"
                      />

                    </svg>

                  </div>

                  <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                    Create account
                  </h1>

                  <p className="text-gray-500 text-sm mt-1">
                    Create your account to get started with HRM.
                  </p>

                </div>

                {/* SERVER ERROR */}

                {serverError && (
                  <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3">

                    <p className="text-red-600 text-xs">
                      {serverError}
                    </p>

                  </div>
                )}

                {/* SUCCESS */}

                {successMessage && (
                  <div className="mb-4 rounded-xl bg-green-50 border border-green-200 px-4 py-3">

                    <p className="text-green-600 text-xs">
                      {successMessage}
                    </p>

                  </div>
                )}

                {/* FORM */}

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-3"
                >

                  {/* NAME */}

                  <div>

                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold mb-1.5"
                    >
                      Full name
                    </label>

                    <input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      {...register("name")}
                      className={`
                        w-full
                        h-10
                        px-4
                        rounded-xl
                        border
                        bg-gray-50
                        outline-none
                        text-sm
                        transition
                        ${
                          errors.name
                            ? "border-red-400"
                            : "border-gray-200 focus:bg-white focus:border-[#0BA5F5] focus:ring-4 focus:ring-[#0BA5F5]/10"
                        }
                      `}
                    />

                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.name.message}
                      </p>
                    )}

                  </div>

                  {/* EMAIL */}

                  <div>

                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold mb-1.5"
                    >
                      Email address
                    </label>

                    <input
                      id="email"
                      type="email"
                      placeholder="you@company.com"
                      {...register("email")}
                      className={`
                        w-full
                        h-10
                        px-4
                        rounded-xl
                        border
                        bg-gray-50
                        outline-none
                        text-sm
                        ${
                          errors.email
                            ? "border-red-400"
                            : "border-gray-200 focus:bg-white focus:border-[#0BA5F5]"
                        }
                      `}
                    />

                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email.message}
                      </p>
                    )}

                  </div>

                  {/* PASSWORD */}

                  <div>

                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold mb-1.5"
                    >
                      Password
                    </label>

                    <div className="relative">

                      <input
                        id="password"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Create a password"
                        {...register("password")}
                        className={`
                          w-full
                          h-10
                          px-4
                          pr-16
                          rounded-xl
                          border
                          bg-gray-50
                          outline-none
                          text-sm
                          ${
                            errors.password
                              ? "border-red-400"
                              : "border-gray-200 focus:bg-white focus:border-[#0BA5F5]"
                          }
                        `}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            !showPassword
                          )
                        }
                        className="
                          absolute
                          right-4
                          top-1/2
                          -translate-y-1/2
                          text-xs
                          font-semibold
                          text-gray-400
                          hover:text-black
                        "
                      >
                        {showPassword
                          ? "Hide"
                          : "Show"}
                      </button>

                    </div>

                    {errors.password && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.password.message}
                      </p>
                    )}

                  </div>

                  {/* CONFIRM PASSWORD */}

                  <div>

                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold mb-1.5"
                    >
                      Confirm password
                    </label>

                    <div className="relative">

                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Confirm your password"
                        {...register("confirmPassword")}
                        className={`
                          w-full
                          h-10
                          px-4
                          pr-16
                          rounded-xl
                          border
                          bg-gray-50
                          outline-none
                          text-sm
                          ${
                            errors.confirmPassword
                              ? "border-red-400"
                              : "border-gray-200 focus:bg-white focus:border-[#0BA5F5]"
                          }
                        `}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                        className="
                          absolute
                          right-4
                          top-1/2
                          -translate-y-1/2
                          text-xs
                          font-semibold
                          text-gray-400
                          hover:text-black
                        "
                      >
                        {showConfirmPassword
                          ? "Hide"
                          : "Show"}
                      </button>

                    </div>

                    {errors.confirmPassword && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.confirmPassword.message}
                      </p>
                    )}

                  </div>

                  {/* ROLE */}

                  <div>

                    <label
                      htmlFor="role"
                      className="block text-sm font-semibold mb-1.5"
                    >
                      Choose role
                    </label>

                    <select
                      id="role"
                      {...register("role")}
                      defaultValue=""
                      className={`
                        w-full
                        h-10
                        px-4
                        rounded-xl
                        border
                        bg-gray-50
                        outline-none
                        text-sm
                        ${
                          errors.role
                            ? "border-red-400"
                            : "border-gray-200 focus:bg-white focus:border-[#0BA5F5]"
                        }
                      `}
                    >

                      <option value="" disabled>
                        Select your role
                      </option>

                      <option value="HR">
                        HR
                      </option>

                      <option value="MANAGER">
                        Manager
                      </option>

                      <option value="EMPLOYEE">
                        Employee
                      </option>

                    </select>

                    {errors.role && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.role.message}
                      </p>
                    )}

                  </div>

                  {/* TERMS */}

                  <div>

                    <label className="flex items-start gap-2 cursor-pointer">

                      <input
                        type="checkbox"
                        {...register("terms")}
                        className="mt-0.5 accent-[#0BA5F5]"
                      />

                      <span className="text-xs text-gray-500">
                        I agree to the terms and conditions.
                      </span>

                    </label>

                    {errors.terms && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.terms.message}
                      </p>
                    )}

                  </div>

                  {/* SUBMIT */}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="
                      w-full
                      h-11
                      rounded-full
                      bg-[#0BA5F5]
                      text-white
                      text-sm
                      font-semibold
                      tracking-wide
                      hover:bg-[#078fd4]
                      hover:-translate-y-0.5
                      shadow-lg
                      shadow-[#0BA5F5]/20
                      transition-all
                      duration-300
                      disabled:opacity-60
                      disabled:cursor-not-allowed
                    "
                  >

                    {isSubmitting
                      ? "CREATING ACCOUNT..."
                      : "CREATE ACCOUNT"}

                  </button>

                </form>

                {/* LOGIN */}

                <p className="text-center text-xs text-gray-500 mt-4">

                  Already have an account?{" "}

                  <Link
                    href="/login"
                    className="font-semibold text-[#0BA5F5] hover:underline"
                  >
                    Sign in
                  </Link>

                </p>

                {/* SECURITY */}

                <div className="mt-3 flex justify-center">

                  <div className="flex items-center gap-2 text-[10px] text-gray-400">

                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >

                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z"
                      />

                    </svg>

                    Secure & encrypted registration

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}

/* =========================================================
   FEATURE
========================================================= */

function Feature({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-3">

      <div
        className="
          w-6
          h-6
          rounded-full
          bg-white/15
          border
          border-white/20
          flex
          items-center
          justify-center
        "
      >

        <svg
          className="w-3.5 h-3.5 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 13l4 4L19 7"
          />

        </svg>

      </div>

      <span className="text-white/90 text-xs">
        {text}
      </span>

    </div>
  );
}
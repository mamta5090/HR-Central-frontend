// "use client";

// import { useState } from "react";
// import Link from "next/link";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { api } from "@/lib/axios";
// import { useRouter } from "next/navigation";

// export default function LoginPage() {
//   const [showPassword, setShowPassword] = useState(false);


//   const router = useRouter()
//   const loginSchema = z.object({
//     email: z
//       .string()
//       .min(1, "Email is required")
//       .email("Invalid email address"),

//     password: z
//       .string()
//       .min(8, "Password must be at least 8 characters"),
//   });

//   type LoginForm = z.infer<typeof loginSchema>;

//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//   } = useForm<LoginForm>({
//     resolver: zodResolver(loginSchema),
//   });

//   const onSubmit = async (data: LoginForm) => {
//     try {
//       const response = await api.post("/auth/login", {
//         email: data.email.trim().toLowerCase(),
//         password: data.password,
//       });

//       console.log("Login successful:", response.data);

//       const { token, user } = response.data;

//       // Store authentication data
//       localStorage.setItem("token", token);
//       localStorage.setItem("user", JSON.stringify(user));

//       router.replace("/");
//     } catch (error: any) {
//       console.error("Login error:", error);

//       const message =
//         error?.response?.data?.message || "Login failed";

//       console.error(message);
//     }
//   };

//   return (
//     <main className="min-h-screen bg-white text-black">

//       {/* ================= HEADER ================= */}
//       <header className="px-6 md:px-8 py-3">
//         <div className="max-w-7xl mx-auto flex items-center justify-between">

//           {/* Logo */}
//           <Link href="/" className="flex items-center gap-2">

//             <div className="w-10 h-10 rounded-xl bg-[#0BA5F5] flex items-center justify-center shadow-md shadow-[#0BA5F5]/20">
//               <span className="text-white text-lg font-bold">
//                 H
//               </span>
//             </div>

//             <div>
//               <h1 className="font-bold text-lg leading-none">
//                 HRM
//               </h1>

//               <p className="text-[8px] text-gray-500 tracking-[0.15em] uppercase mt-1">
//                 Human Resource Management
//               </p>
//             </div>

//           </Link>

//           {/* Back button */}
//           <Link
//             href="/"
//             className="hidden sm:flex items-center gap-1 border border-black rounded-full px-4 py-2 text-xs font-medium hover:bg-black hover:text-white transition"
//           >
//             ← Back to website
//           </Link>

//         </div>
//       </header>


//       {/* ================= MAIN ================= */}
//       <section className="px-4 md:px-8 py-2">

//         <div className="max-w-4xl mx-auto">

//           <div
//             className="
//               grid
//               lg:grid-cols-2
//               min-h-[calc(100vh-90px)]
//               max-h-[680px]
//               rounded-[26px]
//               overflow-hidden
//               border border-gray-200
//               shadow-[0_20px_60px_rgba(0,0,0,0.08)]
//             "
//           >

//             {/* =====================================================
//                 LEFT SIDE
//             ====================================================== */}

//             <div
//               className="
//                 relative
//                 bg-[#0BA5F5]
//                 p-6 md:p-9
//                 flex
//                 flex-col
//                 justify-between
//                 overflow-hidden
//               "
//             >

//               {/* Decorative circles */}

//               <div
//                 className="
//                   absolute
//                   -top-32
//                   -right-32
//                   w-80
//                   h-80
//                   rounded-full
//                   border-[60px]
//                   border-white/10
//                 "
//               />

//               <div
//                 className="
//                   absolute
//                   -bottom-40
//                   -left-40
//                   w-[430px]
//                   h-[430px]
//                   rounded-full
//                   border-[70px]
//                   border-white/10
//                 "
//               />

//               <div
//                 className="
//                   absolute
//                   top-1/2
//                   right-8
//                   w-16
//                   h-16
//                   rounded-full
//                   bg-white/10
//                   blur-sm
//                 "
//               />


//               {/* LEFT CONTENT */}

//               <div className="relative z-10">

//                 {/* Badge */}

//                 <div
//                   className="
//                     inline-flex
//                     items-center
//                     gap-2
//                     bg-white/15
//                     border
//                     border-white/20
//                     text-white
//                     px-3
//                     py-1
//                     rounded-full
//                     text-[10px]
//                     font-semibold
//                     mb-4
//                   "
//                 >
//                   <span className="w-2 h-2 bg-white rounded-full" />

//                   HR MANAGEMENT PLATFORM
//                 </div>


//                 {/* Heading */}

//                 <h2
//                   className="
//                     text-white
//                     text-3xl
//                     md:text-4xl
//                     xl:text-5xl
//                     font-bold
//                     leading-[1.05]
//                     tracking-tight
//                   "
//                 >
//                   Manage people.

//                   <br />

//                   <span className="text-black">
//                     Build
//                   </span>{" "}
//                   your future.
//                 </h2>


//                 {/* Description */}

//                 <p className="text-white/80 text-sm leading-relaxed mt-4 max-w-md">
//                   A smarter way to manage employees, attendance,
//                   leaves, payroll and performance — all from one
//                   powerful platform.
//                 </p>


//                 {/* Features */}

//                 <div className="mt-5 space-y-2.5">

//                   <Feature text="Employee Management" />

//                   <Feature text="Attendance & Leave Tracking" />

//                   <Feature text="Payroll Management" />

//                   <Feature text="Performance Management" />

//                 </div>

//               </div>


//               {/* LEFT BOTTOM */}

//               <div className="relative z-10 mt-6">

//                 <div className="flex items-center gap-3">

//                   <div className="flex -space-x-2">

//                     <div
//                       className="
//                         w-8
//                         h-8
//                         rounded-full
//                         bg-white
//                         border-2
//                         border-[#0BA5F5]
//                         flex
//                         items-center
//                         justify-center
//                         text-[10px]
//                         font-bold
//                       "
//                     >
//                       A
//                     </div>

//                     <div
//                       className="
//                         w-8
//                         h-8
//                         rounded-full
//                         bg-gray-200
//                         border-2
//                         border-[#0BA5F5]
//                         flex
//                         items-center
//                         justify-center
//                         text-[10px]
//                         font-bold
//                       "
//                     >
//                       R
//                     </div>

//                     <div
//                       className="
//                         w-8
//                         h-8
//                         rounded-full
//                         bg-black
//                         text-white
//                         border-2
//                         border-[#0BA5F5]
//                         flex
//                         items-center
//                         justify-center
//                         text-[10px]
//                         font-bold
//                       "
//                     >
//                       S
//                     </div>

//                   </div>

//                   <p className="text-white/80 text-xs">
//                     Built for modern teams
//                   </p>

//                 </div>

//               </div>

//             </div>


//             {/* =====================================================
//                 RIGHT SIDE
//             ====================================================== */}

//             <div
//               className="
//                 bg-white
//                 p-6 md:p-9
//                 flex
//                 items-center
//                 justify-center
//               "
//             >

//               <div className="w-full max-w-md">

//                 {/* LOGIN HEADING */}

//                 <div className="mb-5">

//                   {/* Icon */}

//                   <div
//                     className="
//                       w-10
//                       h-10
//                       rounded-xl
//                       bg-[#0BA5F5]/10
//                       flex
//                       items-center
//                       justify-center
//                       mb-4
//                     "
//                   >

//                     <svg
//                       className="w-5 h-5 text-[#0BA5F5]"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="1.8"
//                         d="M15 7a3 3 0 11-6 0 3 3 0 016 0zM4 21a8 8 0 0116 0"
//                       />
//                     </svg>

//                   </div>


//                   <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
//                     Welcome back
//                   </h1>

//                   <p className="text-gray-500 text-sm mt-1">
//                     Sign in to continue to your HRM dashboard.
//                   </p>

//                 </div>


//                 {/* FORM */}

//                 <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

//                   {/* EMAIL */}

//                   <div>

//                     <label
//                       htmlFor="email"
//                       className="block text-sm font-semibold mb-1.5"
//                     >
//                       Email address
//                     </label>

//                     <input
//                       id="email"
//                       type="email"
//                       placeholder="you@company.com"
//                       {...register("email")}
//                       className={`w-full h-11 px-4 rounded-xl border bg-gray-50 outline-none text-sm transition ${errors.email
//                         ? "border-red-400"
//                         : "border-gray-200 focus:bg-white focus:border-[#0BA5F5] focus:ring-4 focus:ring-[#0BA5F5]/10"
//                         }`}
//                     />

//                     {errors.email && (
//                       <p className="text-red-500 text-xs mt-1">
//                         {errors.email.message}
//                       </p>
//                     )}

//                   </div>


//                   {/* PASSWORD */}

//                   <div>

//                     <div className="flex items-center justify-between mb-1.5">

//                       <label
//                         htmlFor="password"
//                         className="text-sm font-semibold"
//                       >
//                         Password
//                       </label>

//                       <Link
//                         href="/forgot-password"
//                         className="
//                           text-xs
//                           font-semibold
//                           text-[#0BA5F5]
//                           hover:underline
//                         "
//                       >
//                         Forgot password?
//                       </Link>

//                     </div>


//                     <div className="relative">

//                       <input
//                         id="password"
//                         type={showPassword ? "text" : "password"}
//                         placeholder="Enter your password"
//                         {...register("password")}
//                         className={`w-full h-11 px-4 rounded-xl border bg-gray-50 outline-none text-sm transition ${errors.password
//                           ? "border-red-400"
//                           : "border-gray-200 focus:bg-white focus:border-[#0BA5F5] focus:ring-4 focus:ring-[#0BA5F5]/10"
//                           }`}
//                       />
//                       {errors.password && (
//                         <p className="text-red-500 text-xs mt-1">
//                           {errors.password.message}
//                         </p>
//                       )}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setShowPassword(!showPassword)
//                         }
//                         className="
//                           absolute
//                           right-4
//                           top-1/2
//                           -translate-y-1/2
//                           text-xs
//                           font-semibold
//                           text-gray-400
//                           hover:text-black
//                         "
//                       >
//                         {showPassword ? "Hide" : "Show"}
//                       </button>

//                     </div>

//                   </div>





//                   {/* SIGN IN */}

//                   <button
//                     type="submit"
//                     disabled={isSubmitting}
//                     className="w-full h-11 rounded-full bg-[#0BA5F5] text-white text-sm font-semibold hover:bg-[#078fd4] transition disabled:opacity-60"
//                   >
//                     {isSubmitting ? "SIGNING IN..." : "SIGN IN"}
//                   </button>

//                 </form>


//                 {/* DIVIDER */}

//                 <div className="flex items-center gap-4 my-4">

//                   <div className="h-px bg-gray-200 flex-1" />

//                   <span className="text-[10px] text-gray-400">
//                     OR
//                   </span>

//                   <div className="h-px bg-gray-200 flex-1" />

//                 </div>


//                 {/* REGISTER */}

//                 <p className="text-center text-xs text-gray-500">

//                   Don't have an account?{" "}

//                   <Link
//                     href="/signup"
//                     className="
//                       font-semibold
//                       text-[#0BA5F5]
//                       hover:underline
//                     "
//                   >
//                     Create account
//                   </Link>

//                 </p>


//                 {/* SECURITY */}

//                 <div className="mt-4 flex justify-center">

//                   <div
//                     className="
//                       flex
//                       items-center
//                       gap-2
//                       text-[10px]
//                       text-gray-400
//                     "
//                   >

//                     <svg
//                       className="w-3.5 h-3.5"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="1.8"
//                         d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z"
//                       />
//                     </svg>

//                     Secure & encrypted authentication

//                   </div>

//                 </div>

//               </div>

//             </div>

//           </div>

//         </div>

//       </section>

//     </main>
//   );
// }


// /* =========================================================
//    FEATURE COMPONENT
// ========================================================= */

// function Feature({ text }: { text: string }) {

//   return (

//     <div className="flex items-center gap-3">

//       <div
//         className="
//           w-6
//           h-6
//           rounded-full
//           bg-white/15
//           border
//           border-white/20
//           flex
//           items-center
//           justify-center
//         "
//       >

//         <svg
//           className="w-3.5 h-3.5 text-white"
//           fill="none"
//           stroke="currentColor"
//           viewBox="0 0 24 24"
//         >

//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             strokeWidth="2"
//             d="M5 13l4 4L19 7"
//           />

//         </svg>

//       </div>

//       <span className="text-white/90 text-xs">
//         {text}
//       </span>

//     </div>

//   );
// }



"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLogin } from "../../hooks/auth/useLogin";
import type { LoginPayload } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginId, setLoginId] = useState("");
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE">("ADMIN");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loginMutation = useLogin();

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    // Clear old messages
    setSuccessMessage("");
    setErrorMessage("");

    // Basic validation
    if (!email.trim()) {
      setErrorMessage("Email is required.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    if (!loginId.trim()) {
      setErrorMessage("Login ID is required.");
      return;
    }

    const payload: LoginPayload = {
      email: email.trim().toLowerCase(),
      password,
    };

    console.log("Login payload:", payload);

    loginMutation.mutate(payload, {
  onSuccess: (data) => {
  console.log("LOGIN RESPONSE:", data);
  console.log("USER ROLE:", data.user.role);

  localStorage.setItem("token", data.token);
  localStorage.setItem(
    "user",
    JSON.stringify(data.user)
  );

  setSuccessMessage(
    `Login successful! Welcome ${data.user.name}.`
  );

  setTimeout(() => {
    if (data.user.role === "ADMIN") {
      console.log("Redirecting ADMIN...");
      router.push("/admin");
    } else if (data.user.role === "EMPLOYEE") {
      console.log("Redirecting EMPLOYEE...");
      router.push("/employee");
    }
  }, 1000);
},

      onError: (error: any) => {
        console.error(
          "Login error:",
          error?.response?.data || error
        );

        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Login failed. Please check your credentials.";

        setErrorMessage(message);
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-xl bg-white p-8 shadow-md"
      >
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            HRM Login
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Login to your account
          </p>
        </div>

        {/* Role */}
        <div>
          <label
            htmlFor="role"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Login As
          </label>

          <select
            id="role"
            value={role}
            onChange={(e) =>
              setRole(
                e.target.value as "ADMIN" | "EMPLOYEE"
              )
            }
            className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-black"
          >
            <option value="ADMIN">Admin</option>
            <option value="EMPLOYEE">Employee</option>
          </select>
        </div>

        {/* Login ID */}
        <div>
          <label
            htmlFor="loginId"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Login ID
          </label>

          <input
            id="loginId"
            type="text"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            placeholder="Enter Login ID"
            className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-black"
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Email
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-black"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-black"
          />
        </div>

{role === "EMPLOYEE" && (
  <button
    type="button"
    onClick={() => router.push("/forgetPassword")}
    className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
  >
    Forgot Password?
  </button>
)} 

        {/* Success Message */}
        {successMessage && (
          <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <span className="font-bold">✓</span>

            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && !successMessage && (
          <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            <span className="font-bold">!</span>

            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Button */}
        <button
          type="submit"
          disabled={loginMutation.isPending || !!successMessage}
          className="w-full rounded-md bg-black p-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loginMutation.isPending
            ? "Logging in..."
            : successMessage
            ? "Redirecting..."
            : "Login"}
        </button>
      </form>
    </div>
  );
}
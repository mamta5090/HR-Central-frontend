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

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Users,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import { useLogin } from "../../hooks/auth/useLogin";
import type { LoginPayload, LoginResponse } from "@/types/auth";
import { DEMO_ACCOUNTS, type DemoRole } from "@/config/demoAccounts";

/* =========================================================
   IMAGE
========================================================= */

const loginImage =
  "https://media.istockphoto.com/id/1257101256/vector/happy-people-jumping-celebrating-victory-flat-cartoon-characters-illustration.jpg?s=1024x1024&w=is&k=20&c=sg1Ilxc0LFpdgGneFwenK50kE4wWOF2-8HbKDbCko6Q=";

export default function LoginPage() {
  const router = useRouter();

  /* =========================================================
     FORM STATES
  ========================================================= */

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginId, setLoginId] = useState("");

  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE">("ADMIN");

  /* =========================================================
     UI STATES
  ========================================================= */

  const [showPassword, setShowPassword] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  /* =========================================================
     LOGIN MUTATION
  ========================================================= */

  const loginMutation = useLogin();

  /* =========================================================
     HANDLE LOGIN
     Backend logic kept exactly the same
  ========================================================= */

  const handleLoginSuccess = (data: LoginResponse) => {
    console.log("LOGIN RESPONSE:", data);
    console.log("USER ROLE:", data.user.role);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setSuccessMessage(`Login successful! Welcome ${data.user.name}.`);

    setTimeout(() => {
      if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else if (data.user.role === "HR" || data.user.role === "MANAGER") {
        router.push("/hr");
      } else {
        router.push("/employee/profile");
      }
    }, 1000);
  };

  const handleLoginError = (error: any) => {
    console.error("Login error:", error?.response?.data || error);

    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Login failed. Please check your credentials.";

    setErrorMessage(message);
  };

  const submitLogin = (payload: LoginPayload) => {
    setSuccessMessage("");
    setErrorMessage("");
    loginMutation.mutate(payload, {
      onSuccess: handleLoginSuccess,
      onError: handleLoginError,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    /* -------------------------------------------------------
       Basic validation
    ------------------------------------------------------- */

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

    /* -------------------------------------------------------
       Login payload
       DO NOT CHANGE - backend expects this
    ------------------------------------------------------- */

    const payload: LoginPayload = {
      email: email.trim().toLowerCase(),
      password,
    };

    submitLogin(payload);
  };

  /* =========================================================
     DEMO LOGIN
     One click fills the form and signs in with a demo account.
  ========================================================= */

  const handleDemoLogin = (key: DemoRole) => {
    const demo = DEMO_ACCOUNTS[key];

    if (!demo.password) {
      setSuccessMessage("");
      setErrorMessage(
        "This demo account is not configured yet. Please use another login."
      );
      return;
    }

    setRole(demo.role);
    setLoginId(demo.loginId);
    setEmail(demo.email);
    setPassword(demo.password);
    setShowPassword(false);

    submitLogin({
      email: demo.email,
      password: demo.password,
    });
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50/50 text-[#4b5563]">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="h-[80px] flex items-center px-8 md:px-[10%] bg-white">

        <div className="flex items-center gap-1">

        

          <div
            className="
              w-8
              h-8
              border-l-[5px]
              border-b-[5px]
              border-[#168de2]
              rounded-bl-md
            "
          />

          {/* Company name */}

          <div>

            <div
              className="
                text-[26px]
                leading-none
                font-bold
                tracking-wide
                text-[#333]
              "
            >
              HR
            </div>

            <div
              className="
                text-[7px]
                tracking-[2px]
                text-gray-500
              "
            >
              SOFT PRIVATE LIMITED
            </div>

          </div>

        </div>

      </header>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="min-h-[calc(100vh-145px)] flex items-center">

        <div
          className="
            w-full
            max-w-[1450px]
            mx-auto
            px-6
            md:px-12
          "
        >

          <div
            className="
              grid
              grid-cols-1
              lg:grid-cols-2
              gap-12
              lg:gap-20
              items-center
            "
          >

            {/* =================================================
                LEFT LOGIN CARD
            ================================================== */}

            <div className="flex justify-center">

              <div
                className="
                  w-full
                  max-w-[440px]
                  bg-white
                  rounded-[18px]
                  shadow-[0_15px_45px_rgba(36,53,83,0.09)]
                  border
                  border-[#edf0f5]
                  px-10
                  py-5
                "
              >

                {/* =================================================
                    LOGO
                ================================================== */}

                <div className="text-center ">

                  <div className="inline-block">

                    <div
                      className="
                        text-[40px]
                        font-extrabold
                        tracking-[-3px]
                        text-[#a900ff]
                      "
                    >
                      HR
                    </div>

                  

                  </div>

                </div>

                {/* =================================================
                    LOGIN ICON
                ================================================== */}

                <div className="flex justify-center ">

                  <div
                    className="
                      w-[58px]
                      h-[58px]
                      rounded-full
                      bg-white
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <LockKeyhole
                      size={27}
                      className="text-[#4e7eea]"
                    />

                  </div>

                </div>

                {/* =================================================
                    TITLE
                ================================================== */}

                <div className="text-center mb-3">

                 

                  <p
                    className="
                      text-[12px]
                      text-[#8a97a8]
                      mt-1
                      leading-5
                    "
                  >
                    Sign in to continue to your
                    <br />
                    HR-Central workspace.
                  </p>

                </div>

                {/* =================================================
                    SUCCESS MESSAGE
                ================================================== */}

                {successMessage && (

                  <div
                    className="
                      mb-5
                      rounded-lg
                      bg-green-50
                      border
                      border-green-200
                      px-3
                      py-2
                      flex
                      gap-2
                    "
                  >

                    <CheckCircle2
                      size={16}
                      className="
                        text-green-600
                        shrink-0
                        mt-[1px]
                      "
                    />

                    <p className="text-[12px] text-green-700">
                      {successMessage}
                    </p>

                  </div>

                )}

                {/* =================================================
                    ERROR MESSAGE
                ================================================== */}

                {errorMessage && !successMessage && (

                  <div
                    className="
                      mb-5
                      rounded-lg
                      bg-red-50
                      border
                      border-red-200
                      px-3
                      py-2.5
                      flex
                      gap-2
                    "
                  >

                    <AlertCircle
                      size={16}
                      className="
                        text-red-600
                        shrink-0
                        mt-[1px]
                      "
                    />

                    <p className="text-[12px] text-red-600">
                      {errorMessage}
                    </p>

                  </div>

                )}

                {/* =================================================
                    DEMO ACCESS
                    One-click login for reviewers
                ================================================== */}

                <div className="mb-4 rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[#4e7eea]" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a97a8]">
                      Demo Access
                    </p>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleDemoLogin("ADMIN")}
                      disabled={loginMutation.isPending || !!successMessage}
                      className="
                        h-[34px]
                        rounded-[7px]
                        border
                        border-[#d9e0e8]
                        bg-white
                        text-[11px]
                        font-semibold
                        text-[#4b5563]
                        transition
                        hover:border-[#4e7eea]
                        hover:text-[#4e7eea]
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      Login as Admin
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDemoLogin("EMPLOYEE")}
                      disabled={loginMutation.isPending || !!successMessage}
                      className="
                        h-[34px]
                        rounded-[7px]
                        border
                        border-[#d9e0e8]
                        bg-white
                        text-[11px]
                        font-semibold
                        text-[#4b5563]
                        transition
                        hover:border-[#4e7eea]
                        hover:text-[#4e7eea]
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      Login as Employee
                    </button>
                  </div>

                  <p className="mt-2 text-[10px] leading-4 text-[#9aa9bb]">
                    One-click demo login for reviewers. Use the Admin account
                    to explore the complete application.
                  </p>
                </div>

                {/* =================================================
                    FORM
                ================================================== */}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >

                  {/* =================================================
                      ROLE
                  ================================================== */}

                  <div>

                    <label
                      htmlFor="role"
                      className="
                        block
                        text-[12px]
                        font-medium
                        text-[#66809e]
                        mb-2
                      "
                    >
                      Login As
                    </label>

                    <div className="relative">

                      <select
                        id="role"
                        value={role}
                        onChange={(e) =>
                          setRole(
                            e.target.value as
                              | "ADMIN"
                              | "EMPLOYEE"
                          )
                        }
                        className="
                          w-full
                          h-[42px]
                          px-3
                          pr-10
                          rounded-[7px]
                          border
                          border-[#d9e0e8]
                          bg-white
                          text-[12px]
                          text-[#4b5563]
                          outline-none
                          appearance-none
                          focus:border-[#5880e9]
                          focus:ring-2
                          focus:ring-[#5880e9]/10
                          transition
                        "
                      >

                        <option value="ADMIN">
                          Admin
                        </option>

                        <option value="EMPLOYEE">
                          Employee
                        </option>

                      </select>

                      {/* Dropdown arrow */}

                      <div
                        className="
                          pointer-events-none
                          absolute
                          right-3
                          top-1/2
                          -translate-y-1/2
                          text-[#9aa9bb]
                          text-[11px]
                        "
                      >
                        ▼
                      </div>

                    </div>

                  </div>

                  {/* =================================================
                      LOGIN ID
                  ================================================== */}

                  <div>

                    <label
                      htmlFor="loginId"
                      className="
                        block
                        text-[12px]
                        font-medium
                        text-[#66809e]
                        mb-2
                      "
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
                      placeholder="Enter Login ID"
                      autoComplete="username"
                      className="
                        w-full
                        h-[42px]
                        px-3
                        rounded-[7px]
                        border
                        border-[#d9e0e8]
                        bg-white
                        text-[12px]
                        text-[#4b5563]
                        outline-none
                        placeholder:text-[#c8d0da]
                        focus:border-[#5880e9]
                        focus:ring-2
                        focus:ring-[#5880e9]/10
                        transition
                      "
                    />

                  </div>

                  {/* =================================================
                      EMAIL
                  ================================================== */}

                  <div>

                    <label
                      htmlFor="email"
                      className="
                        block
                        text-[12px]
                        font-medium
                        text-[#66809e]
                        mb-2
                      "
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) =>
                        setEmail(e.target.value)
                      }
                      placeholder="Enter your email"
                      autoComplete="email"
                      className="
                        w-full
                        h-[42px]
                        px-3
                        rounded-[7px]
                        border
                        border-[#d9e0e8]
                        bg-white
                        text-[12px]
                        text-[#4b5563]
                        outline-none
                        placeholder:text-[#c8d0da]
                        focus:border-[#5880e9]
                        focus:ring-2
                        focus:ring-[#5880e9]/10
                        transition
                      "
                    />

                  </div>

                  {/* =================================================
                      PASSWORD
                  ================================================== */}

                  <div>

                    {/* Password label + forgot password */}

                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        mb-2
                      "
                    >

                      <label
                        htmlFor="password"
                        className="
                          block
                          text-[12px]
                          font-medium
                          text-[#66809e]
                        "
                      >
                        Password
                      </label>

                      {/* Employee forgot password */}

                      {role === "EMPLOYEE" && (

                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              "/forgetPassword"
                            )
                          }
                          className="
                            text-[11px]
                            font-medium
                            text-[#4e7eea]
                            hover:text-[#315fce]
                            hover:underline
                            transition
                          "
                        >
                          Forgot Password?
                        </button>

                      )}

                    </div>

                    {/* Password input */}

                    <div className="relative">

                      <input
                        id="password"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        value={password}
                        onChange={(e) =>
                          setPassword(e.target.value)
                        }
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className="
                          w-full
                          h-[42px]
                          px-3
                          pr-10
                          rounded-[7px]
                          border
                          border-[#d9e0e8]
                          bg-white
                          text-[12px]
                          text-[#4b5563]
                          outline-none
                          placeholder:text-[#c8d0da]
                          focus:border-[#5880e9]
                          focus:ring-2
                          focus:ring-[#5880e9]/10
                          transition
                        "
                      />

                      {/* Show / Hide password */}

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            !showPassword
                          )
                        }
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="
                          absolute
                          right-3
                          top-1/2
                          -translate-y-1/2
                          text-gray-400
                          hover:text-[#5880e9]
                          transition
                        "
                      >

                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}

                      </button>

                    </div>

                  </div>

                  {/* =================================================
                      SECURITY MESSAGE
                  ================================================== */}

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                      pt-1
                    "
                  >

                    <ShieldCheck
                      size={15}
                      className="text-[#63a8eb]"
                    />

                    <p className="text-[10px] text-[#9aa9bb]">
                      Your account information is protected and secure.
                    </p>

                  </div>

                  {/* =================================================
                      LOGIN BUTTON
                  ================================================== */}

                  <button
                    type="submit"
                    disabled={
                      loginMutation.isPending ||
                      !!successMessage
                    }
                    className="
                      w-full
                      h-[42px]
                      mt-1
                      rounded-[7px]
                      bg-[#4e7eea]
                      hover:bg-[#4169da]
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                      text-white
                      text-[12px]
                      font-semibold
                      transition
                      flex
                      items-center
                      justify-center
                      gap-2
                      shadow-sm
                    "
                  >

                    {loginMutation.isPending ? (

                      <>
                        <Loader2
                          size={15}
                          className="animate-spin"
                        />

                        Logging in...
                      </>

                    ) : successMessage ? (

                      <>
                        <CheckCircle2 size={15} />

                        Redirecting...
                      </>

                    ) : (

                      "Login"

                    )}

                  </button>

                </form>

              </div>

            </div>

            {/* =================================================
                RIGHT SIDE
                Same visual style as Forget Password
            ================================================== */}

            <div
              className="
                hidden
                lg:flex
                flex-col
                items-center
                text-center
              "
            >

              <div className="max-w-[540px]">

                {/* =================================================
                    SMALL BRAND
                ================================================== */}

                <div className="">

                  <span
                    className="
                      text-[15px]
                      font-bold
                      text-[#4b1a75]
                    "
                  >
                    HR
                  </span>

                  <span
                    className="
                      text-[15px]
                      font-bold
                      text-[#a900ff]
                    "
                  >
                    Central
                  </span>

                  <span
                    className="
                      text-[8px]
                      text-[#a900ff]
                      ml-1
                    "
                  >
                    HR
                  </span>

                </div>

                {/* =================================================
                    RIGHT HEADING
                ================================================== */}

                <h2
                  className="
                    text-[24px]
                    md:text-[27px]
                    font-bold
                    text-[#39145c]
                    leading-8
                  "
                >
                  Your HR Journey Starts Here
                  <br />
                  Let's Make Work Better
                </h2>

                {/* =================================================
                    IMAGE
                ================================================== */}

                <div className="flex justify-center my-7">

                  <img
                    src={loginImage}
                    alt="Happy people celebrating together"
                    className="
                      w-[390px]
                      h-[260px]
                      object-contain
                    "
                  />

                </div>

                {/* =================================================
                    DESCRIPTION
                ================================================== */}

                <h3
                  className="
                    text-[17px]
                    font-bold
                    text-[#343434]
                  "
                >
                  Simple. Smart. People-Focused.
                  <br />
                  Your HRMS, Your Way.
                </h3>

                {/* =================================================
                    EXPLORE BUTTON
                ================================================== */}

                <button
                  type="button"
                  onClick={() => {
                    /*
                     * UI-only button.
                     * It does NOT affect login/backend logic.
                     */
                    console.log("Explore HRMS clicked");
                  }}
                  className="
                    mt-2
                    px-6
                    h-[38px]
                    rounded-full
                    bg-[#54177d]
                    hover:bg-[#431264]
                    text-white
                    text-[12px]
                    font-medium
                    transition
                  "
                >
                  Explore HRMS
                </button>

                {/* =================================================
                    FEATURES
                ================================================== */}

                <div className="flex justify-center gap-7 ">

                  {/* People */}

                  <div className="text-center">

                    <div
                      className="
                        w-11
                        h-11
                        rounded-full
                        bg-[#eef4ff]
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >

                      <Users
                        size={19}
                        className="text-[#4e7eea]"
                      />

                    </div>

                    <p
                      className="
                        text-[10px]
                        font-semibold
                        text-[#526174]
                      "
                    >
                      People
                    </p>

                  </div>

                  {/* Secure */}

                  <div className="text-center">

                    <div
                      className="
                        w-11
                        h-11
                        rounded-full
                        bg-white
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >

                      <LockKeyhole
                        size={19}
                        className="text-[#a900ff]"
                      />

                    </div>

                    <p
                      className="
                        text-[10px]
                        font-semibold
                        text-[#526174]
                      "
                    >
                      Secure
                    </p>

                  </div>

                  {/* HR Made Easy */}

                  <div className="text-center">

                    <div
                      className="
                        w-11
                        h-11
                        rounded-full
                        bg-white
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >

                      <ShieldCheck
                        size={19}
                        className="text-[#36a878]"
                      />

                    </div>

                    <p
                      className="
                        text-[10px]
                        font-semibold
                        text-[#526174]
                      "
                    >
                      HR Made Easy
                    </p>

                  </div>

                </div>

                {/* =================================================
                    BOTTOM TEXT
                ================================================== */}

                <div className="mt-10">

                  <h3
                    className="
                      text-[18px]
                      font-semibold
                      text-[#526174]
                    "
                  >
                    Empowering People. Simplifying HR.
                  </h3>

                  <p
                    className="
                      text-[12px]
                      text-gray-400
                      mt-1
                    "
                  >
                    Everything your team needs in one place.
                  </p>

                  {/* Small dot */}

                  <div
                    className="
                      w-2
                      h-2
                      bg-[#63a8eb]
                      rounded-full
                      mx-auto
                      mt-7
                    "
                  />

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <footer
        className="
          h-[65px]
          flex
          items-center
          justify-center
          bg-white
        "
      >

        <p
          className="
            text-[10px]
            text-[#9aa9bb]
          "
        >
          HR-Central
        </p>

      </footer>

    </div>
  );
}
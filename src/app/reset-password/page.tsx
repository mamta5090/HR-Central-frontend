
"use client";

import { FormEvent, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";
import { api } from "@/lib/axios";

const resetImage =
  "https://media.istockphoto.com/id/1257101256/vector/happy-people-jumping-celebrating-victory-flat-cartoon-characters-illustration.jpg?s=1024x1024&w=is&k=20&c=sg1Ilxc0LFpdgGneFwenK50kE4wWOF2-8HbKDbCko6Q=";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginId=searchParams.get("loginId");

  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = searchParams.get("token");
  const loginId = searchParams.get("loginId");

    if (!token) {
      setError("Invalid or missing reset link.");
      return;
    }

    if (!newPassword) {
      setError("Please enter your new password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

     const response = await api.post("/auth/password", {
  caseType: 2,
  loginId: loginId,
  token: token,
  password: newPassword,
});

      setSuccess(
        response.data?.message ||
          "Your password has been reset successfully."
      );

      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
          "Reset link is invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-[#4b5563]">

      {/* =====================================================
          HEADER
      ====================================================== */}
      <header className="h-[80px] flex items-center px-8 md:px-[10%] bg-white">
        <Link href="/login">
          <div className="flex items-center gap-2">

            <div className="w-8 h-8 border-l-[5px] border-b-[5px] border-[#168de2] rounded-bl-md" />

            <div>
              <div className="text-[26px] leading-none font-bold tracking-wide text-[#333]">
                JABIT
              </div>

              <div className="text-[7px] tracking-[2px] text-gray-500">
                SOFT PRIVATE LIMITED
              </div>
            </div>

          </div>
        </Link>
      </header>

      {/* =====================================================
          MAIN
      ====================================================== */}
      <main className="min-h-[calc(100vh-145px)] flex items-center">

        <div className="w-full max-w-[1450px] mx-auto px-6 md:px-12">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* =================================================
                LEFT RESET PASSWORD CARD
            ================================================== */}
            <div className="flex justify-center">

              <div
                className="
                  w-full
                  max-w-[410px]
                  bg-white
                  rounded-[18px]
                  shadow-[0_15px_45px_rgba(36,53,83,0.09)]
                  border border-[#edf0f5]
                  px-9
                  py-8
                "
              >

                {/* Logo */}
                <div className="text-center mb-7">
                  <div className="inline-block">

                    <div
                      className="
                        text-[40px]
                        font-extrabold
                        tracking-[-3px]
                        text-[#a900ff]
                      "
                    >
                      Jabit
                    </div>

              

                  </div>
                </div>

                {/* Back */}
                <Link
                  href="/login"
                  className="
                    inline-flex
                    items-center
                    gap-2
                    text-[12px]
                    text-[#4e7eea]
                    hover:text-[#315fce]
                    transition
                    mb-6
                  "
                >
                  <ArrowLeft size={14} />
                  Back to login
                </Link>

                {/* Icon */}
                <div className="flex justify-center mb-5">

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

                {/* Heading */}
                <div className="text-center mb-7">

                  <h1 className="text-[21px] font-bold text-[#303b4b]">
                    Create a New Password
                  </h1>

                  <p className="text-[12px] text-[#8a97a8] mt-2 leading-5">
                    Choose a strong password to keep your
                    <br />
                    employee account safe and secure.
                  </p>

                </div>

                {/* Error */}
                {error && (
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
                      className="text-red-600 shrink-0 mt-[1px]"
                    />

                    <p className="text-[12px] text-red-600">
                      {error}
                    </p>
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div
                    className="
                      mb-3
                      rounded-lg
                      bg-green-50
                      border
                      border-green-200
                      px-3
                      py-2.5
                      flex
                      gap-2
                    "
                  >
                    <CheckCircle2
                      size={16}
                      className="text-green-600 shrink-0 mt-[1px]"
                    />

                    <p className="text-[12px] text-green-700">
                      {success}
                    </p>
                  </div>
                )}

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="space-y-2"
                >

                  {/* New Password */}
                  <div>

                    <label
                      htmlFor="newPassword"
                      className="
                        block
                        text-[12px]
                        font-medium
                        text-[#66809e]
                        mb-2
                      "
                    >
                      New Password
                    </label>

                    <div className="relative">

                      <input
                        id="newPassword"
                        type={
                          showNewPassword
                            ? "text"
                            : "password"
                        }
                        value={newPassword}
                        onChange={(e) =>
                          setNewPassword(e.target.value)
                        }
                        placeholder="Enter new password"
                        autoComplete="new-password"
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
                          outline-none
                          placeholder:text-[#c8d0da]
                          focus:border-[#5880e9]
                          focus:ring-2
                          focus:ring-[#5880e9]/10
                          transition
                        "
                      />

                      <button
                        type="button"
                        aria-label={
                          showNewPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        onClick={() =>
                          setShowNewPassword(
                            !showNewPassword
                          )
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
                        {showNewPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>

                    </div>

                  </div>

                  {/* Confirm Password */}
                  <div>

                    <label
                      htmlFor="confirmPassword"
                      className="
                        block
                        text-[12px]
                        font-medium
                        text-[#66809e]
                        mb-2
                      "
                    >
                      Confirm Password
                    </label>

                    <div className="relative">

                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(
                            e.target.value
                          )
                        }
                        placeholder="Confirm your password"
                        autoComplete="new-password"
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
                          outline-none
                          placeholder:text-[#c8d0da]
                          focus:border-[#5880e9]
                          focus:ring-2
                          focus:ring-[#5880e9]/10
                          transition
                        "
                      />

                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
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
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>

                    </div>

                  </div>

                  {/* Password Hint */}
                  <div className="flex items-center gap-2 pt-1">

                    <ShieldCheck
                      size={15}
                      className="text-[#63a8eb]"
                    />

                    <p className="text-[10px] text-[#9aa9bb]">
                      Use at least 8 characters for a secure password.
                    </p>

                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading || !token}
                    className="
                      w-full
                      h-[42px]
                      mt-2
                      rounded-[7px]
                      bg-[#4e7eea]
                      hover:bg-[#4169da]
                      disabled:opacity-60
                      disabled:cursor-not-allowed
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
                    {loading ? (
                      <>
                        <Loader2
                          size={15}
                          className="animate-spin"
                        />
                        Updating Password...
                      </>
                    ) : (
                      "Update Password"
                    )}
                  </button>

                </form>

                {/* Login */}
                <div className="flex justify-center mt-5">

                  <Link
                    href="/login"
                    className="
                      text-[12px]
                      font-semibold
                      text-[#4e7eea]
                      hover:text-[#315fce]
                    "
                  >
                    Remember your password? Login
                  </Link>

                </div>

              </div>

            </div>

            {/* =================================================
                RIGHT CONTENT
            ================================================== */}
            <div className="hidden lg:flex flex-col items-center text-center">

              <div className="max-w-[540px]">

                {/* Small Logo */}
                <div className="mb-3">

                  <span className="text-[15px] font-bold text-[#4b1a75]">
                    Jabit
                  </span>

                  <span className="text-[15px] font-bold text-[#a900ff]">
                    soft
                  </span>

                  <span className="text-[8px] text-[#a900ff] ml-1">
                    HR
                  </span>

                </div>

                {/* Main Heading */}
                <h2
                  className="
                    text-[24px]
                    md:text-[27px]
                    font-bold
                    text-[#39145c]
                    leading-8
                  "
                >
                  Welcome Back to a
                  <br />
                  Smarter Workday
                </h2>

                {/* Image */}
                <div className="flex justify-center my-7">

                  <img
                    src={resetImage}
                    alt="People celebrating together"
                    className="
                      w-[390px]
                      h-[260px]
                      object-contain
                      drop-shadow-[0_15px_20px_rgba(70,60,100,0.08)]
                    "
                  />

                </div>

                {/* Text */}
                <h3 className="text-[18px] font-bold text-[#343434]">
                  Secure Your Account. Keep Moving Forward.
                </h3>

                <p className="text-[13px] text-[#7b8797] mt-2 leading-5 max-w-[430px] mx-auto">
                  Your people, your work, and your progress deserve
                  a secure place to grow.
                </p>

                {/* Features */}
                <div className="flex justify-center gap-8 mt-6">

                  <div className="text-center">

                    <div
                      className="
                        w-10
                        h-10
                        rounded-full
                        bg-[#eef4ff]
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >
                      <ShieldCheck
                        size={18}
                        className="text-[#4e7eea]"
                      />
                    </div>

                    <p className="text-[10px] font-semibold text-[#526174]">
                      Secure
                    </p>

                  </div>

                  <div className="text-center">

                    <div
                      className="
                        w-10
                        h-10
                        rounded-full
                        bg-[#f7efff]
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >
                      <LockKeyhole
                        size={18}
                        className="text-[#a900ff]"
                      />
                    </div>

                    <p className="text-[10px] font-semibold text-[#526174]">
                      Protected
                    </p>

                  </div>

                  <div className="text-center">

                    <div
                      className="
                        w-10
                        h-10
                        rounded-full
                        bg-white
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-2
                      "
                    >
                      <CheckCircle2
                        size={18}
                        className="text-[#36a878]"
                      />
                    </div>

                    <p className="text-[10px] font-semibold text-[#526174]">
                      Simple
                    </p>

                  </div>

                </div>

                {/* Bottom Text */}
                <div className="mt-10">

                  <h3 className="text-[18px] font-semibold text-[#526174]">
                    Your HR. Your Team. Your Success.
                  </h3>

                  <p className="text-[12px] text-gray-400 mt-1">
                    Jabit HR makes everyday work simpler.
                  </p>

                  <div className="w-2 h-2 bg-[#63a8eb] rounded-full mx-auto mt-7" />

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

      {/* =====================================================
          FOOTER
      ====================================================== */}
      <footer className="h-[65px] flex items-center justify-center bg-white">

        <p className="text-[10px] text-[#9aa9bb]">
          © Jabit Soft Private Limited | Privacy Policy | Terms of Service
        </p>

      </footer>

    </div>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
          <Loader2
            size={22}
            className="animate-spin text-[#3e8dde]"
          />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}


"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/axios";

const resetImage =
  "https://media.istockphoto.com/id/1257101256/vector/happy-people-jumping-celebrating-victory-flat-cartoon-characters-illustration.jpg?s=1024x1024&w=is&k=20&c=sg1Ilxc0LFpdgGneFwenK50kE4wWOF2-8HbKDbCko6Q=";

export default function ForgotPasswordPage() {
  const [loginId, setLoginId] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!loginId.trim()) {
      setError("Please enter your Login ID.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/password", {
        caseType: 1,
        loginId: loginId.trim(),
      });

      setSuccess(
        response.data?.message ||
          "Reset password link has been sent to your registered email."
      );

      setLoginId("");
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
          "Unable to send reset link. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-[#4b5563]">
      {/* ================= HEADER ================= */}
      <header className="h-[80px] flex items-center px-8 md:px-[10%]">
        <Link href="/login">
          <div className="flex items-center">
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
          </div>
        </Link>
      </header>

      {/* ================= MAIN ================= */}
      <main className="min-h-[calc(100vh-145px)] flex items-center">
        <div className="w-full max-w-[1450px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* ================= LEFT CARD ================= */}
            <div className="flex justify-center">
              <div
                className="
                  w-full
                  max-w-[390px]
                  min-h-[500px]
                  bg-white
                  rounded-[14px]
                  shadow-[0_10px_35px_rgba(0,0,0,0.08)]
                  border border-gray-100
                  px-9
                  py-9
                  flex
                  flex-col
                "
              >
                {/* Jabit HR Logo */}
                <div className="text-center mb-7">
                  <div className="inline-block">
                    <span
                      className="
                        text-[42px]
                        font-extrabold
                        tracking-[-3px]
                        text-[#a900ff]
                      "
                    >
                      Jabit
                    </span>

                    <span
                      className="
                        text-[42px]
                        font-extrabold
                        tracking-[-3px]
                        text-[#a900ff]
                      "
                    >
                      t
                    </span>

                    <div className="text-[11px] font-bold text-[#a900ff] -mt-2 mr-1 text-right">
                      HR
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
                    text-[13px]
                    text-[#4e7eea]
                    hover:text-[#315fce]
                    transition
                    mb-5
                  "
                >
                  <ArrowLeft size={14} />
                  Back to login options
                </Link>

                {/* ================= IMAGE ================= */}
                <div className="w-full flex justify-center mb-5">
                  <div className="w-[210px] h-[145px] flex items-center justify-center overflow-hidden rounded-xl">
                    <img
                      src={resetImage}
                      alt="Happy people celebrating"
                      className="
                        w-full
                        h-full
                        object-contain
                      "
                    />
                  </div>
                </div>

                {/* Heading */}
                <div className="text-center mb-6">
                  <h1 className="text-[17px] font-semibold text-[#4b5563]">
                    We&apos;ve Got You Covered!
                  </h1>

                  <p className="text-[12px] text-[#8a97a8] mt-2 leading-5">
                    Forgot your password? No worries!
                    <br />
                    Enter your Login ID and we&apos;ll help you get back in.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2">
                    <p className="text-[12px] text-red-600">
                      {error}
                    </p>
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="mb-4 rounded-md bg-green-50 border border-green-200 px-3 py-2 flex gap-2">
                    <CheckCircle2
                      size={16}
                      className="text-green-600 shrink-0 mt-[1px]"
                    />

                    <p className="text-[12px] text-green-700">
                      {success}
                    </p>
                  </div>
                )}

                {/* ================= FORM ================= */}
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col flex-1"
                >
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
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="Employee Number"
                      autoComplete="username"
                      className="
                        w-full
                        h-[38px]
                        px-3
                        rounded-[6px]
                        border
                        border-[#d9e0e8]
                        bg-white
                        text-[12px]
                        text-gray-700
                        outline-none
                        placeholder:text-[#c8d0da]
                        focus:border-[#5880e9]
                        focus:ring-1
                        focus:ring-[#5880e9]/20
                      "
                    />
                  </div>

                  <div className="flex justify-center mt-auto pt-8">
                    <button
                      type="submit"
                      disabled={loading}
                      className="
                        min-w-[100px]
                        h-[36px]
                        px-5
                        rounded-[5px]
                        bg-[#5278e4]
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
                      "
                    >
                      {loading ? (
                        <>
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                          Sending
                        </>
                      ) : (
                        "Send Link"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* ================= RIGHT SECTION ================= */}
            <div className="hidden lg:flex flex-col items-center text-center">
              <div className="max-w-[500px]">

                {/* Small logo */}
                <div className="mb-3">
                  <span className="text-[15px] font-bold text-[#4b1a75]">
                    Jabit
                  </span>

                  <span className="text-[15px] font-bold text-[#a900ff]">
                    soft
                  </span>

                  <span className="text-[8px] text-[#a900ff]">
                    HR
                  </span>
                </div>

                <h2
                  className="
                    text-[20px]
                    md:text-[22px]
                    font-bold
                    text-[#39145c]
                    leading-7
                  "
                >
                  Your HR Journey Starts Here
                  <br />
                  Let&apos;s Make Work Better
                </h2>

                {/* ================= RIGHT IMAGE ================= */}
                <div className="flex justify-center mt-5 mb-5">
                  <img
                    src={resetImage}
                    alt="People celebrating"
                    className="
                      w-[330px]
                      h-[220px]
                      object-contain
                    "
                  />
                </div>

                <p className="text-[15px] font-bold text-[#343434]">
                  Simple. Smart. People-Focused.
                </p>

                <p className="text-[15px] font-bold text-[#343434]">
                  Your HRMS, Your Way.
                </p>

                <button
                  type="button"
                  className="
                    mt-4
                    px-5
                    py-2
                    rounded-full
                    bg-[#48106c]
                    hover:bg-[#35074f]
                    text-white
                    text-[12px]
                    transition
                  "
                >
                  Explore HRMS
                </button>

                <div className="mt-16">
                  <h3 className="text-[19px] font-semibold text-[#526174]">
                    Empowering People. Simplifying HR.
                  </h3>

                  <p className="text-[12px] text-gray-400 mt-1">
                    Everything your team needs in one place.
                  </p>

                  <div className="w-2 h-2 bg-[#63a8eb] rounded-full mx-auto mt-8" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="h-[65px] flex items-center justify-center">
        <p className="text-[10px] text-[#9aa9bb]">
          © Jabit Soft Private Limited | Privacy Policy | Terms of Service
        </p>
      </footer>
    </div>
  );
}
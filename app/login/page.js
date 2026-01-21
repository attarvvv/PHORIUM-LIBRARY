"use client";

import { signIn } from "next-auth/react";
import { redirect } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  async function handleLogin(formData) {
    const email = formData.get("email")
    const pw = formData.get("pw")

    const response = await signIn("credentials", {
      redirect: false,
      email: email,
      pw: pw,
    });

    if (!response || !response.ok) {
      alert("Fail To Login");
      return null;
    }

    alert("Success");

    if (email.endsWith("@admin.id")){
     router.push("/dashboard")
    } else {
      router.push("/home");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-sans">
      <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-2">
        <div className="hidden md:flex p-16 items-center justify-center bg-gray-50">
          <div className="w-full max-w-md">
            <Image
              src="/images/Login-rafiki.png"
              alt="Login Illustration"
              width={500}
              height={500}
              className="w-full h-auto"
            />
          </div>
        </div>
        <div className="p-8 md:p-16 flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 text-[#01579B]">
            SIGN IN 
          </h1>

          <p className="text-center text-sm text-gray-600 mb-8">
            Don't have an account?
            <a
              href="#"
              className="text-[#01579B] font-semibold hover:underline ml-1"
            >
              Sign Up
            </a>
          </p>
          <button
            type="button"
            className="w-full py-3 px-4 border-2 border-gray-300 rounded-lg flex items-center justify-center gap-3 hover:bg-gray-50 transition mb-6"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="font-medium text-gray-700">Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-gray-500 font-medium text-sm">Or</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          {/* FORM NYA  */}
          <form action={handleLogin} className="w-full">
            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-[#01579B] mb-2"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#01579B] transition"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="pw"
                className="block text-sm font-semibold text-[#01579B] mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="pw"
                name="pw"
                placeholder="Enter your password"
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#01579B] transition"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#01579B] text-white font-bold text-lg py-4 rounded-lg hover:bg-[#014a82] transition"
            >
              NEXT
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

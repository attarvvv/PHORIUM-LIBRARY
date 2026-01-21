"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function SidebarModal() {
  const pathname = usePathname(); 
  
  return (
    <aside className="w-64 bg-white shadow-lg h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8 px-4">
          <Image
            src="/images/phorium.png"
            width={48}
            height={48}
            alt="Phorium Logo"
            className="rounded-lg"
          />
          <h1 className="text-2xl font-bold text-[#01579B]">PHORIUM</h1>
        </div>

        <nav className="space-y-2">
          {/* Dashboard */}
          <a
            href="/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold ${
              pathname === "/dashboard"
                ? "bg-blue-50 text-[#01579B]"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span></span> Dashboard
          </a>

            {/* Books */}
          <a
            href="/dashboard/books"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold ${
              pathname === "/dashboard/books"
                ? "bg-blue-50 text-[#01579B]"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span></span> Books
          </a>

          {/* Students */}
          <a
            href="/dashboard/students"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold ${
              pathname === "/dashboard/students"
                ? "bg-blue-50 text-[#01579B]"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span></span> Students
          </a>

          {/* Borrowed */}
          <a
            href="/dashboard/borrowed"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold ${
              pathname === "/dashboard/borrowed"
                ? "bg-blue-50 text-[#01579B]"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span></span> Borrowed
          </a>

        </nav>
      </div>

      <div className="absolute bottom-6 w-full px-6">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-700 text-white rounded-lg hover:bg-red-800 font-semibold"
        >
          <span></span> LOGOUT
        </button>
      </div>
    </aside>
  );
}

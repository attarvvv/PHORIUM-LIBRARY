"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { getMyTransactions } from "@/lib/actions";

export default function BorrowHistoryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
      return;
    }
    if (session) {
      loadTransactions();
    }
  }, [session]);

  async function loadTransactions() {
    setLoading(true);
    try {
      const data = await getMyTransactions(session.user.id);
      setTransactions(data);
    } catch (err) {
      console.error("Failed to load transactions:", err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "-";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function statusBadge(status) {
    if (status === "pending") {
      return { text: "Pending", className: "bg-yellow-100 text-yellow-800" };
    }
    if (status === "borrowed") {
      return { text: "Approved", className: "bg-green-100 text-green-800" };
    }
    if (status === "returned") {
      return { text: "Returned", className: "bg-blue-100 text-blue-800" };
    }
    if (status === "rejected") {
      return { text: "Rejected", className: "bg-red-100 text-red-800" };
    }
    return { text: status, className: "bg-gray-100 text-gray-700" };
  }

  const visible = transactions
    .filter((t) => (filter === "all" ? true : t.status === filter))
    .filter((t) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.author && t.author.toLowerCase().includes(q)) ||
        (t.status && t.status.toLowerCase().includes(q))
      );
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Borrow History</h1>
            <p className="text-gray-500">Lihat status peminjamanmu.</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search title / author / status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-[#01579B] outline-none"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-[#01579B] outline-none"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="borrowed">Approved</option>
              <option value="returned">Returned</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">
              {transactions.filter((t) => t.status === "pending").length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-green-600">
              {transactions.filter((t) => t.status === "borrowed").length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Rejected</p>
            <p className="text-2xl font-bold text-red-600">
              {transactions.filter((t) => t.status === "rejected").length}
            </p>
          </div>
        </div>

        {/* list */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#01579B] mx-auto mb-4"></div>
              <p className="text-gray-600">Loading history...</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
              <p className="text-gray-600">
                Belum ada peminjaman yang cocok dengan filtermu.
              </p>
            </div>
          ) : (
            visible.map((t) => {
              const badge = statusBadge(t.status);
              return (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 items-center"
                >
                  <div className="w-20 h-28 relative rounded-lg overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex-shrink-0">
                    {t.cover_image ? (
                      <img
                        src={t.cover_image}
                        alt={t.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        📘
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-gray-800">{t.title}</h3>
                        <p className="text-sm text-gray-500">{t.author}</p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.className}`}
                        >
                          {badge.text}
                        </span>
                        <p className="text-xs text-gray-400 mt-2">
                          {formatDate(t.borrow_date)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <p>
                          Due:{" "}
                          <span className="font-semibold text-gray-700">
                            {formatDate(t.due_date)}
                          </span>
                        </p>
                        {t.status === "rejected" && (
                          <p className="text-xs text-red-600 mt-1">
                            Alasan: {t.reason || "No Reason"}
                          </p>
                        )}
                        {t.status === "pending" && (
                          <p className="text-xs text-yellow-700 mt-1">
                            Menunggu persetujuan admin
                          </p>
                        )}
                        {t.status === "borrowed" && (
                          <p className="text-xs text-green-700 mt-1">
                            Already Borrowed
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {t.status === "pending" && (
                          <button
                            onClick={() =>
                              alert(
                                "Permintaan masih pending. Tunggu persetujuan admin."
                              )
                            }
                            className="px-3 py-2 text-sm rounded-lg bg-yellow-50 border border-yellow-200"
                          >
                            Info
                          </button>
                        )}

                        {t.status === "borrowed" && (
                          <button
                            onClick={() => {
                              alert("Please return before the due date");
                            }}
                            className="px-3 py-2 text-sm rounded-lg bg-blue-50 border border-blue-100"
                          >
                            Return Info
                          </button>
                        )}

                        {t.status === "rejected" && (
                          <button
                            onClick={() =>
                              alert("Borrow was rejected by admin")
                            }
                            className="px-3 py-2 text-sm rounded-lg bg-red-50 border border-red-100"
                          >
                            Help
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* small note */}
        <div className="text-center text-xs text-gray-400 mt-8">
          <p>
            Catatan: Status diperbarui saat admin approve/reject. Refresh
            otomatis setelah perubahan.
          </p>
        </div>
      </div>
    </div>
  );
}

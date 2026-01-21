"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getAllBorrowedBooks, returnBookAD, approveBorrowRequest, rejectBorrowRequest } from "@/lib/actions";
import SidebarModal from "@/components/SidebarModal";
import ExportBorrowedButton from "@/components/ExportBorrowedButton";

export default function BorrowedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (session && session.user?.role === "admin") {
      loadBorrowedBooks();
    }
  }, [session]);

  async function loadBorrowedBooks() {
    console.log("🔄 Loading borrowed books...");
    const data = await getAllBorrowedBooks();
    console.log("📦 Borrowed data:", data);
    setBorrowedBooks(data);
  }

  async function handleApprove(transactionId, bookTitle) {
    if (confirm(`Approve borrow request for "${bookTitle}"?`)) {
      const result = await approveBorrowRequest(transactionId, session.user.id);
      
      if (result.success) {
        alert(result.message);
        loadBorrowedBooks();
      } else {
        alert(result.message);
      }
    }
  }

  async function handleReject(transactionId, bookTitle) {
    if (confirm(`Reject borrow request for "${bookTitle}"?`)) {
      const result = await rejectBorrowRequest(transactionId, session.user.id);
      
      if (result.success) {
        alert(result.message);
        loadBorrowedBooks();
      } else {
        alert(result.message);
      }
    }
  }

  async function handleReturn(transactionId, bookId, bookTitle) {
    if (confirm(`Mark "${bookTitle}" as returned?`)) {
      const result = await returnBookAD(bookId, null);
      
      if (result.success) {
        alert(result.message);
        loadBorrowedBooks();
      } else {
        alert(result.message);
      }
    }
  }

  function formatDate(dateString) {
    if (!dateString || dateString === 'Invalid Date') return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  }

  function getDaysStatus(daysOverdue, status) {
    if (status === 'pending') {
      return {
        text: "Pending Approval",
        color: "text-blue-600 font-bold"
      };
    }
    
    if (daysOverdue > 0) {
      return {
        text: `Overdue ${daysOverdue} days`,
        color: "text-red-600 font-bold"
      };
    } else if (daysOverdue === 0) {
      return {
        text: "Due Today!",
        color: "text-orange-600 font-bold"
      };
    } else {
      return {
        text: `${Math.abs(daysOverdue)} days left`,
        color: "text-green-600"
      };
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#01579B] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session || session.user?.role !== "admin") {
    router.push("/login");
    return null;
  }

  const filteredBooks = borrowedBooks.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCount = borrowedBooks.filter(b => b.status === 'pending').length;
  const borrowedCount = borrowedBooks.filter(b => b.status === 'borrowed').length;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SidebarModal />

      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Borrowed Books</h2>
            <p className="text-gray-600">Manage all currently borrowed books</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-semibold">
              {filteredBooks.length} Active
            </span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending Approval</p>
                <p className="text-3xl font-bold text-blue-600">{pendingCount}</p>
              </div>
              <div className="text-4xl">⏳</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Borrowed</p>
                <p className="text-3xl font-bold text-orange-600">{borrowedCount}</p>
              </div>
              <div className="text-4xl">📖</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Due Soon (3 days)</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {borrowedBooks.filter(b => b.status === 'borrowed' && b.days_overdue >= -3 && b.days_overdue < 0).length}
                </p>
              </div>
              <div className="text-4xl">⚠️</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Overdue</p>
                <p className="text-3xl font-bold text-red-600">
                  {borrowedBooks.filter(b => b.status === 'borrowed' && b.days_overdue > 0).length}
                </p>
              </div>
              <div className="text-4xl">🚨</div>
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">📚 Active Borrowings</h3>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="🔍 Search books or borrowers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
              />
              {/* Ini button export nya! */}
              <ExportBorrowedButton borrowedBooks={filteredBooks} />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Book Cover</th>
                  <th className="px-4 py-3 text-left">Book Title</th>
                  <th className="px-4 py-3 text-left">Borrower</th>
                  <th className="px-4 py-3 text-left">Borrow Date</th>
                  <th className="px-4 py-3 text-left">Due Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.length > 0 ? (
                  filteredBooks.map((item) => {
                    const daysStatus = getDaysStatus(item.days_overdue, item.status);
                    return (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <img
                            src={item.cover_image}
                            alt={item.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{item.title}</p>
                          <p className="text-sm text-gray-500">{item.author}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{item.username}</p>
                          <p className="text-sm text-gray-500">{item.email}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {formatDate(item.borrow_date)}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {formatDate(item.due_date)}
                        </td>
                        <td className="px-4 py-3">
                          <p className={daysStatus.color}>
                            {daysStatus.text}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {item.status === 'pending' ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleApprove(item.id, item.title)}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(item.id, item.title)}
                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-semibold"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleReturn(item.id, item.book_id, item.title)}
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
                            >
                              Mark as Returned
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="px-4 py-12 text-center text-gray-500">
                      No borrowed books found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
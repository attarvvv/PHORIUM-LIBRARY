"use client";

import { useState } from "react";
import { borrowBook } from "@/lib/actions";
import { useSession } from "next-auth/react";

export default function DetailBookModal({ book, onClose, onSuccess }) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  async function handleBorrow() {
    if (!session?.user?.id) {
      alert("Please login first!");
      return;
    }

    if (confirm(`Confirm borrowing "${book.title}"?\n\nYour request will be sent to admin for approval.`)) {
      setLoading(true);

      const result = await borrowBook(book.id, session.user.id);

      if (result.success) {
        alert(result.message);
        if (onSuccess) onSuccess(); // AGAR KE REFRESH
        onClose(); // Tutup modal
      } else {
        alert(result.message);
      }

      setLoading(false);
    }
  }

  function getStatusDisplay() {
    if (book.status === 'ready') {
      return {
        text: 'Available',
        className: 'bg-green-100 text-green-800'
      };
    } else if (book.status === 'pending') {
      return {
        text: 'Pending Approval',
        className: 'bg-blue-100 text-blue-800'
      };
    } else if (book.status === 'borrowed') {
      return {
        text: 'Borrowed',
        className: 'bg-red-100 text-red-800'
      };
    }
  }

  const statusDisplay = getStatusDisplay();

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-3xl font-bold text-gray-800">{book.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-3xl"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
            <img
              src={book.cover_image}
              alt={book.title}
              className="w-full h-96 object-contain rounded-lg"
            />
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 font-semibold">Author</p>
              <p className="text-lg text-gray-800">{book.author}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500 font-semibold">Category</p>
              <p className="text-lg text-gray-800">{book.category || "N/A"}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500 font-semibold">Status</p>
              <span className={`inline-block px-4 py-2 rounded-b-lg text-sm font-semibold ${statusDisplay.className}`}>
                {statusDisplay.text}
              </span>
            </div>

            {book.status === 'borrowed' && book.borrower_name && (
              <div>
                <p className="text-sm text-gray-500 font-semibold">Borrowed By</p>
                <p className="text-lg text-gray-800">{book.borrower_name}</p>
              </div>
            )}

            {book.status === 'borrowed' && book.due_date && (
              <div>
                <p className="text-sm text-gray-500 font-semibold">Due Date</p>
                <p className="text-lg text-red-600 font-semibold">
                  {new Date(book.due_date).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                  })}
                </p>
              </div>
            )}

            <div className="pt-4">
              {book.status === 'ready' ? (
                <button 
                  onClick={handleBorrow}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-[#01579B] text-white rounded-lg hover:bg-[#014a82] font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {loading ? "Processing..." : "Request to Borrow"}
                </button>
              ) : book.status === 'pending' ? (
                <div className="w-full px-6 py-3 bg-blue-100 text-blue-700 rounded-lg text-center font-semibold">
                  Waiting for Admin Approval
                </div>
              ) : (
                <div className="w-full px-6 py-3 bg-gray-200 text-gray-500 rounded-lg text-center font-semibold">
                  Currently Borrowed
                </div>
              )}
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Books must be returned within 14 days. Late returns may result in penalties.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 font-semibold mb-2">Description</p>
          <p className="text-gray-700">
            This is a great book in the {book.category} category by {book.author}. 
            Perfect for readers interested in this subject matter.
          </p>
        </div>
      </div>
    </div>
  );
}
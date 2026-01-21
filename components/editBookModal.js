"use client";

import { useState } from "react";
import { updateBook } from "@/lib/actions";

export default function EditBookModal({ book, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    formData.append("id", book.id);
    
    const result = await updateBook(formData);

    if (result.success) {
      alert(result.message);
      onSuccess();
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-2xl font-bold mb-6">Edit Book</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Title *</label>
            <input
              type="text"
              name="title"
              defaultValue={book.title}
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Author *</label>
            <input
              type="text"
              name="author"
              defaultValue={book.author}
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Cover Image URL</label>
            <input
              type="text"
              name="cover_image"
              defaultValue={book.cover_image}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Category</label>
            <select
              name="category"
              defaultValue={book.category}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            >
              <option value="Fiction">Fiction</option>
              <option value="Education">Education</option>
              <option value="Design">Design</option>
              <option value="Technology">Technology</option>
              <option value="Science">Science</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Status</label>
            <select
              name="status"
              defaultValue={book.status}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            >
              <option value="ready">Ready</option>
              <option value="borrowed">Borrowed</option>
            </select>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-[#01579B] text-white rounded-lg hover:bg-[#014a82] disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
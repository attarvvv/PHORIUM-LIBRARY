"use client";

import { useState } from "react";
import { addBook } from "@/lib/actions";
import Image from "next/image";

export default function AddBookModal({ onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    if (selectedFile) {
      formData.append('cover_image_file', selectedFile);
    }

    const result = await addBook(formData);

    if (result.success) {
      alert(result.message);
      onSuccess();
    } else {
      alert(result.message || "Failed to add book");
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6">Add New Book</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Title *</label>
            <input
              type="text"
              name="title"
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Author *</label>
            <input
              type="text"
              name="author"
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Cover Image *</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#01579B] file:text-white hover:file:bg-[#014a82] cursor-pointer"
            />
            {imagePreview && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">Preview:</p>
                <Image
                  src={imagePreview}
                  alt="Preview"
                  width={200}
                  height={280}
                  className="w-40 h-56 object-cover rounded-lg shadow-lg mx-auto"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Category</label>
            <select
              name="category"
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
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-[#01579B] text-white rounded-lg hover:bg-[#014a82] disabled:opacity-50 font-semibold"
            >
              {loading ? "Adding..." : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
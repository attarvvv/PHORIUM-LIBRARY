"use client";

import { useState } from "react";
import { updateStudent } from "@/lib/actions";

export default function EditStudentModal({ student, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    formData.append("id", student.id);
    // nah codingan ini untuk memberi tahu server kalo data yang di ubah tuh dari id yang dipilih
    const result = await updateStudent(formData);

    if (result.success) {
      alert(result.message);
      onSuccess();
    }
    setLoading(false);
  }

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg p-8 w-full max-w-md shadow-2xl"
      >
        <h2 className="text-2xl font-bold mb-6">Edit Student</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Username *</label>
            <input
              type="text"
              name="username"
            //   nah  ini yang bikin username nya ikut muncul didalam field edit, student.username manggil data dari username si student
              defaultValue={student.username}  
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Email *</label>
            <input
              type="email"
              name="email"
              //   nah  ini yang bikin email nya ikut muncul didalam field edit, student.email manggil data dari email si student
              defaultValue={student.email}
              required
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
            />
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
              {loading ? "Updating..." : "Update Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
"use client";

import * as XLSX from 'xlsx';

export default function ExportBorrowedButton({ borrowedBooks }) {
  
  function handleExport() {
    if (!borrowedBooks || borrowedBooks.length === 0) {
      alert("Nggak ada data yang bisa di-export!");
      return;
    }

    //  buat Excel
    const exportData = borrowedBooks.map((book, index) => {
      // Hitung status
      let status = "";
      if (book.days_overdue > 0) {
        status = `Overdue ${book.days_overdue} hari`;
      } else if (book.days_overdue === 0) {
        status = "Jatuh tempo hari ini!";
      } else {
        status = `${Math.abs(book.days_overdue)} hari lagi`;
      }

      return {
        "No": index + 1,
        "Judul Buku": book.title || "-",
        "Penulis": book.author || "-",
        "Kategori": book.category || "-",
        "Nama Peminjam": book.borrower_name || book.username || "-",
        "Email Peminjam": book.borrower_email || book.email || "-",
        "Tanggal Pinjam": book.borrow_date ? formatDate(book.borrow_date) : "-",
        "Tanggal Jatuh Tempo": book.due_date ? formatDate(book.due_date) : "-",
        "Status": status
      };
    });

    // Bikin worksheet dari data
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Set lebar kolom biar rapih
    const columnWidths = [
      { wch: 5 },   // No
      { wch: 30 },  // Judul Buku
      { wch: 20 },  // Penulis
      { wch: 15 },  // Kategori
      { wch: 20 },  // Nama Peminjam
      { wch: 25 },  // Email Peminjam
      { wch: 18 },  // Tanggal Pinjam
      { wch: 18 },  // Tanggal Jatuh Tempo
      { wch: 20 }   // Status
    ];
    worksheet['!cols'] = columnWidths;

    // Bikin workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Peminjaman");

    // Bikin nama file dengan tanggal hari ini
    const today = new Date();
    const fileName = `Data_Peminjaman_Buku_${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, fileName);
  }

  function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  }

  return (
    <button
      onClick={handleExport}
      className="px-6 py-2 bg-[#01579B] text-white rounded-lg hover:bg-[#014a82] font-semibold flex items-center gap-2"
    >
       Export to Excel
    </button>
  );
}
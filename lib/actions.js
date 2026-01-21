"use server"

import bcrypt from "bcryptjs";
import connection from "./database";
import { redirect } from "next/navigation";
import Login from "@/app/login/page";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { z } from "zod";

const registerSchema = z.object({
  username: z.string().min(3, "Username minimal 3 karakter"),
  email: z.string().email("Email tidak valid"),
  pw: z.string().min(6, "Password minimal 6 karakter"),
});

export async function StoreUser(formData) {
  const rawData = {
    username: formData.get("username"),
    email: formData.get("email"),
    pw: formData.get("pw"),
  };

  // Validasi form
  const parsed = registerSchema.safeParse(rawData);

  if (!parsed.success) {
    // Kalau tidak valid, kirim error balik ke UI
    return {
      success: false,
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  // Ambil data yang sudah pasti valid
  const { username, email, pw } = parsed.data;

  const hashedPw = bcrypt.hashSync(pw);
  const role = email.endsWith("@admin.id") ? "admin" : "siswa";

  await connection.execute(
    "INSERT INTO users (username, email, pw, role) VALUES (?, ?, ?, ?)",
    [username, email, hashedPw, role]
  );

  redirect("login");
}

export async function getUserByEmail(email) {
const [user] = await connection.execute(
    "select * from users where email = ?",
    [email]
)

if(!user.length) return null 

return user[0]
}

export async function getAllBooks() {
    const [books]= await connection.execute(
        `SELECT books.*, users.username as borrower_name FROM books LEFT JOIN users ON books.borrowed_by = users.id ORDER BY books.created_at DESC`
    )
    return books
}

export async function getBookById(id) {
    const [books] = await connection.execute(
        "SELECT * FROM books WHERE id = ?",[id]
    )
    if(!books.length) return null
    return books[0]
}

export async function addBook(formData) {
  try {
    const title = formData.get("title");
    const author = formData.get("author");
    const category = formData.get("category");
    const status = formData.get("status") || "ready";

    // Ambil file yang dikirim dari frontend
    const file = formData.get("cover_image_file"); // sesuai key 
    let savedFilePath = "/images/books/book1.jpg";

    if (file && file.size > 0) {
      // sanitize nama file
      const originalName = file.name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9.\-_]/g, "");
      const fileName = `${Date.now()}-${originalName}`;

      // folder target di public
      const uploadDir = path.join(process.cwd(), "public", "images", "books");

      // pastikan folder ada 
      await mkdir(uploadDir, { recursive: true });

      // baca isi file jadi buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // tulis file ke disk
      const fullPath = path.join(uploadDir, fileName);
      await writeFile(fullPath, buffer);

      
      savedFilePath = `/images/books/${fileName}`;
    }

    // Simpan ke database
    await connection.execute(
      "INSERT INTO books (title, author, cover_image, category, status) VALUES (?,?,?,?,?)",
      [title, author, savedFilePath, category, status]
    );

    revalidatePath("/dashboard");
    return { success: true, message: "Buku Berhasil ditambahkan!" };
  } catch (err) {
    console.error("addBook error:", err);
    return { success: false, message: "Gagal menambahkan buku. Cek server log." };
  }
}



export async function updateBook(formData) {
    const id = formData.get("id")
    const title = formData.get("title")
    const author = formData.get("author")
    const cover_image = formData.get("cover_image")
    const category = formData.get("category")
    const status = formData.get("status")

    await connection.execute(
        "UPDATE books SET title=?, author=?, cover_image=?, category=?, status=? WHERE id=?",
        [title, author, cover_image, category, status, id]
    )

    revalidatePath("/dashboard")
    return { success: true, message: "Book updated successfully!" }
}

export async function deleteBook(id) {
    await connection.execute("DELETE FROM books WHERE id =?",[id])
    revalidatePath("/dashboard")
    return {success: true, message:"Buku Berhasil dihapus!"}
}
// untuk statistiknya
export async function getStatistics() {
    const [totalBooks] = await connection.execute ("SELECT COUNT (*) as count FROM books")
    const [totalStudents] = await connection.execute ("SELECT COUNT (*) as count FROM users WHERE role ='siswa'")
    const [BorrowedBooks] = await connection.execute ("SELECT COUNT (*) as count FROM books WHERE status='borrowed'")
    const [overdueBooks] = await connection.execute ("SELECT COUNT (*) as count FROM books WHERE status='borrowed'AND due_date < CURDATE()")

    return{
        totalBooks: totalBooks[0].count, 
        totalStudents:totalStudents[0].count,
        BorrowedBooks: BorrowedBooks[0].count,
        overdueBooks: overdueBooks[0].count,
    }
}



// nah ini buat menampilkan data dari array atau kumpulan data students, makanya dia pake array students kan
export async function getAllStudents() {
    const [students] = await connection.execute(
        `SELECT id, username, email, role, created_at 
         FROM users 
         WHERE role = 'siswa' 
         ORDER BY created_at DESC`
    )
    return students
}

// where role siswa itu buat mencari orang yang punya role siswa aja

// nah ini buat kaya nyari students berdasakan id nya
export async function getStudentById(id) {
    const [students] = await connection.execute(
        "SELECT id, username, email, role FROM users WHERE id = ?",
        [id]
    )
    if(!students.length) return null
    return students[0]
}

// Update student
export async function updateStudent(formData) {
    const id = formData.get("id")
    const username = formData.get("username")
    const email = formData.get("email")

    await connection.execute(
        "UPDATE users SET username=?, email=? WHERE id=?",
        [username, email, id]
    )

    revalidatePath("/dashboard/students")
    return { success: true, message: "Student updated successfully!" }
}


export async function deleteStudent(id) {  
    await connection.execute("DELETE FROM users WHERE id = ?", [id])
    revalidatePath("/dashboard/students")
    return { success: true, message: "Student deleted successfully!" }
}

//  nah ini tuh fungsinya buat delete students berdasarkan id


// Pinjam buku
export async function borrowBook(bookId, userId) {
  try {
    const [books] = await connection.execute(
      "SELECT status FROM books WHERE id = ?",
      [bookId]
    );

    if (!books.length) {
      return { success: false, message: "Book not found!" };
    }

    if (books[0].status !== 'ready') {
      return { success: false, message: "Book is not available!" };
    }

    const [existing] = await connection.execute(
      "SELECT * FROM transactions WHERE book_id = ? AND user_id = ? AND status IN ('pending', 'borrowed')",
      [bookId, userId]
    );

    if (existing.length > 0) {
      return { success: false, message: "You already have a pending or active request for this book" };
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const dueDateString = dueDate.toISOString().split('T')[0];

    await connection.execute(
      "INSERT INTO transactions (book_id, user_id, due_date, status) VALUES (?, ?, ?, 'pending')",
      [bookId, userId, dueDateString]
    );

    await connection.execute(
      "UPDATE books SET status='pending', borrowed_by=?, due_date=? WHERE id=?",
      [userId, dueDateString, bookId]
    );

    revalidatePath("/home");
    return { 
      success: true, 
      message: "Borrow request submitted! Waiting for admin approval." 
    };

  } catch (error) {
    console.error("Borrow error:", error);
    return { success: false, message: "Failed to borrow book. Please try again." };
  }
}
// Kembalikan buku
export async function returnBook(bookId, userId) {
  try {
    // 1. Cari transaksi aktif
    const [transactions] = await connection.execute(
      "SELECT id FROM transactions WHERE book_id=? AND user_id=? AND status='borrowed' ORDER BY borrow_date DESC LIMIT 1",
      [bookId, userId]
    );

    if (!transactions.length) {
      return { success: false, message: "No active transaction found!" };
    }

    const transactionId = transactions[0].id;

    // 2. Update transaksi
    await connection.execute(
      "UPDATE transactions SET status='returned', return_date=CURDATE() WHERE id=?",
      [transactionId]
    );

    // 3. Update status buku
    await connection.execute(
      "UPDATE books SET status='ready', borrowed_by=NULL, due_date=NULL WHERE id=?",
      [bookId]
    );

    revalidatePath("/home");
    return { success: true, message: "Book returned successfully!" };

  } catch (error) {
    console.error("Return error:", error);
    return { success: false, message: "Failed to return book. Please try again." };
  }
}

// Ambil transaksi user 
export async function getMyTransactions(userId) {
  const [transactions] = await connection.execute(
    `SELECT 
      t.id,
      t.book_id,
      b.title,
      b.author,
      b.cover_image,
      t.borrow_date,
      t.due_date,
      t.return_date,
      t.status
    FROM transactions t
    JOIN books b ON t.book_id = b.id
    WHERE t.user_id = ?
    ORDER BY t.borrow_date DESC`,
    [userId]
  );
  return transactions;
}

// Kembalikan buku (support admin override)
export async function returnBookAD(bookId, userId = null) {
  try {
    let query;
    let params;

    if (userId) {
      query = "SELECT id FROM transactions WHERE book_id=? AND user_id=? AND status='borrowed' ORDER BY borrow_date DESC LIMIT 1";
      params = [bookId, userId];
    } else {
      query = "SELECT id FROM transactions WHERE book_id=? AND status='borrowed' ORDER BY borrow_date DESC LIMIT 1";
      params = [bookId];
    }

    const [transactions] = await connection.execute(query, params);

    if (!transactions.length) {
      return { success: false, message: "No active transaction found!" };
    }

    const transactionId = transactions[0].id;

    // Update transaksi
    await connection.execute(
      "UPDATE transactions SET status='returned', return_date=CURDATE() WHERE id=?",
      [transactionId]
    );

    // Update status buku
    await connection.execute(
      "UPDATE books SET status='ready', borrowed_by=NULL, due_date=NULL WHERE id=?",
      [bookId]
    );

    revalidatePath("/dashboard/borrowed");
    return { success: true, message: "Book returned successfully!" };

  } catch (error) {
    console.error("Return error:", error);
    return { success: false, message: "Failed to return book. Please try again." };
  }
}

export async function getAllBorrowedBooks() {
  const [books] = await connection.execute(
    `SELECT 
        t.id,
        t.book_id,
        t.borrow_date,
        t.due_date,
        t.status,
        b.title,
        b.author,
        b.cover_image,
        b.category,
        u.username,
        u.email,
        DATEDIFF(CURDATE(), t.due_date) as days_overdue
     FROM transactions t
     JOIN books b ON t.book_id = b.id
     JOIN users u ON t.user_id = u.id
     WHERE t.status IN ('pending', 'borrowed')
     ORDER BY 
        CASE t.status 
          WHEN 'pending' THEN 1 
          WHEN 'borrowed' THEN 2 
        END,
        t.created_at DESC`
  );

  return books;
}

export async function getAllBorrowedBooksForExport() {
  const [books] = await connection.execute(
    `SELECT 
        books.id as book_id,
        books.title,
        books.author,
        books.category,
        books.due_date,
        users.username AS borrower_name,
        users.email AS borrower_email,
        transactions.borrow_date,
        transactions.status,
        DATEDIFF(CURDATE(), books.due_date) as days_overdue
     FROM books
     LEFT JOIN users ON books.borrowed_by = users.id
     LEFT JOIN transactions ON transactions.book_id = books.id 
        AND transactions.user_id = users.id 
        AND transactions.status = 'borrowed'
     WHERE books.status = 'borrowed'
     ORDER BY books.due_date ASC`
  );

  return books;
}

export async function approveBorrowRequest(transactionId, adminId) {
  try {
    const [transaction] = await connection.execute(
      "SELECT * FROM transactions WHERE id = ? AND status = 'pending'",
      [transactionId]
    );

    if (!transaction.length) {
      return { success: false, message: "Transaction not found or already processed" };
    }

    await connection.execute(
      "UPDATE transactions SET status = 'borrowed', borrow_date = NOW() WHERE id = ?",
      [transactionId]
    );

    await connection.execute(
      "UPDATE books SET status = 'borrowed' WHERE id = ?",
      [transaction[0].book_id]
    );

    revalidatePath("/dashboard/borrowed");
    return { success: true, message: "Borrow request approved!" };
  } catch (error) {
    console.error("Error approving:", error);
    return { success: false, message: "Failed to approve request" };
  }
}

export async function rejectBorrowRequest(transactionId) {
  try {
    const [transaction] = await connection.execute(
      "SELECT * FROM transactions WHERE id = ? AND status = 'pending'",
      [transactionId]
    );

    if (!transaction.length) {
      return { success: false, message: "Transaction not found or already processed" };
    }

    await connection.execute(
      "UPDATE transactions SET status = 'rejected' WHERE id = ?",
      [transactionId]
    );

    await connection.execute(
      "UPDATE books SET status = 'ready', borrowed_by = NULL, due_date = NULL WHERE id = ?",
      [transaction[0].book_id]
    );

    revalidatePath("/dashboard/borrowed");
    return { success: true, message: "Borrow request rejected." };
  } catch (error) {
    console.error("Error rejecting:", error);
    return { success: false, message: "Failed to reject request" };
  }
}
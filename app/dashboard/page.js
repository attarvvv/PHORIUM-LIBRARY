  "use client";

  import { useSession, signOut } from "next-auth/react";
  import { useRouter } from "next/navigation";
  import { useState, useEffect } from "react";
  import { getAllBooks, getStatistics, deleteBook } from "@/lib/actions";
  import  AddBookModal from "@/components/addBookModal";
  import EditBookModal from "@/components/editBookModal";
  import Image from "next/image";
  import SidebarModal from "@/components/SidebarModal";

  export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [books, setBooks] = useState([]);
    const [stats, setStats] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [viewMode, setViewMode] = useState("grid");

    useEffect(() => {
      if (session && session.user?.role === "admin") {
        loadData();
      }
    }, [session]);

    async function loadData() {
      const booksData = await getAllBooks();
      const statsData = await getStatistics();
      setBooks(booksData);
      setStats(statsData);
    }

    async function handleDelete(id) {
      if (confirm("Are you sure you want to delete this book?")) {
        await deleteBook(id);
        loadData();
        alert("Book deleted successfully!");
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
  // gapake middleware tapi ketahan lewat sini jadi kalo bukan admin gabisa masuk ke dashboard

    if (!session || session.user?.role !== "admin") {
      router.push("/login");
      return (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-600">Redirecting...</p>
        </div>
      );
    }

    const filteredBooks = books.filter(book =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar buat menu dikiri */}
        <SidebarModal></SidebarModal>

        {/* Konten utama */}
        <main className="flex-1 p-8">
          {/* Header kaya biasa selayaknya header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Admin Dashboard</h2>
              <p className="text-gray-600">Welcome back, {session.user?.name}!</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold">
                {session.user?.role}
              </span>
            </div>
          </div>

          {/* Ini kaya untuk semacam analytics atau statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Total Books</p>
                  <p className="text-3xl font-bold text-[#01579B]">{stats.totalBooks || 0}</p>
                </div>
                <div className="text-4xl"></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Students</p>
                  <p className="text-3xl font-bold text-green-600">{stats.totalStudents || 0}</p>
                </div>
                <div className="text-4xl"></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Borrowed</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.borrowedBooks || 0}</p>
                </div>
                <div className="text-4xl"></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Overdue</p>
                  <p className="text-3xl font-bold text-red-600">{stats.overdueBooks || 0}</p>
                </div>
                <div className="text-4xl"></div>
              </div>
            </div>
          </div>

          {/* Ini buat pilihan diatas tampilan buku */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6"> 
              {/* bier bisa berjarak saya pakein between */}
              <h3 className="text-2xl font-bold text-gray-800">📚 Books Management</h3>
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="Search books..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-[#01579B] outline-none"
                />
                <button
                  onClick={() => setViewMode(viewMode === "grid" ? "table" : "grid")}
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {viewMode === "grid" ? "📋 Table" : "🔲 Grid"}
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-2 bg-[#01579B] text-white rounded-lg hover:bg-[#014a82] font-semibold"
                >
                  + Add New Book
                </button>
              </div>
            </div>

            {/* Ini buat tampilan buku ya */}
            {viewMode === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <div key={book.id} className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition">
                    <img
                      src={book.cover_image.startsWith('/') ? book.cover_image : `/${book.cover_image}`}
                      alt={book.title}
                      className="w-full h-56 object-contain rounded-lg mb-4"
                        />
                    <h4 className="font-bold text-lg mb-1 truncate">{book.title}</h4>
                    <p className="text-gray-600 text-sm mb-2">{book.author}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        book.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {book.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedBook(book);
                          setShowEditModal(true);
                        }}
                        className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="flex-1 px-3 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Ini buat versi table nya */}
            {viewMode === "table" && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left">ID</th>
                      <th className="px-4 py-3 text-left">Title</th>
                      <th className="px-4 py-3 text-left">Author</th>
                      <th className="px-4 py-3 text-left">Category</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBooks.map((book) => (
                      <tr key={book.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{book.id}</td>
                        <td className="px-4 py-3 font-semibold">{book.title}</td>
                        <td className="px-4 py-3">{book.author}</td>
                        <td className="px-4 py-3">{book.category}</td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            book.status === 'ready' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {book.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedBook(book);
                                setShowEditModal(true);
                              }}
                              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(book.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>

        {/* ini modal niat addbook muncul */}
        {showAddModal && (
          <AddBookModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => {
              loadData();
              setShowAddModal(false);
            }}
          />
        )}

        {showEditModal && selectedBook && (
          <EditBookModal
            book={selectedBook}
            onClose={() => setShowEditModal(false)}
            onSuccess={() => {
              loadData();
              setShowEditModal(false);
            }}
          />  
        )}
      </div>
    );
  } 
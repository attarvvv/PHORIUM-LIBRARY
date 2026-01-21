"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";
import { getAllBooks } from "@/lib/actions";
import DetailBookModal from "@/components/DetailBookModal";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    if (session) {
      loadBooks();
    }
  }, [session]);

  async function loadBooks() {
    const booksData = await getAllBooks();
    setBooks(booksData);
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#01579B] mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading your library...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    router.push("/login");
    return null;
  }

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="home" className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">

      {/*  Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100">
  <div className="max-w-7xl mx-auto px-6 py-4">
    <div className="flex justify-between items-center">
      
      {/* Logo  */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute inset-0 bg-[#01579B] blur-xl opacity-20 rounded-full"></div>
          <Image
            src="/images/phorium.png"
            width={48}
            height={48}
            alt="Phorium Logo"
            className="rounded-xl relative"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#01579B] to-indigo-600  bg-clip-text text-transparent">
            PHORIUM
          </h1>
          <p className="text-xs text-gray-500">Digital Library</p>
        </div>
      </div>

      {/* Menu Links */}
      <div className="hidden md:flex items-center gap-6">
        <a href="#home" className="text-gray-700 font-semibold hover:text-[#01579B] transition">
          Home
        </a>
        <a href="#books" className="text-gray-700 font-semibold hover:text-[#01579B] transition">
          Books
        </a>
        <a href="/home/history" className="text-gray-700 font-semibold hover:text-[#01579B] transition">
      History
    </a>

      </div>

      {/* User Info */}
      <div className="flex items-center gap-4">
        <div className="text-right hidden md:block">
          <p className="font-semibold text-gray-800">{session.user?.name}</p>
          <p className="text-xs text-gray-500">{session.user?.email}</p>
        </div>
        
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 font-semibold transition-all shadow-lg shadow-red-500/30 hover:shadow-xl"
        >
          Logout
        </button>
      </div>

    </div>
  </div>
</nav>


      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-3">
            Welcome, <span className="bg-gradient-to-r from-[#01579B] to-indigo-600 bg-clip-text text-transparent">{session.user?.name}</span>! 👋
          </h2>
          <p className="text-gray-600 text-lg mb-8">Discover your next favorite book from our collection</p>
        </div>

        {/* Featured Books */}
        <div className="flex items-end justify-center gap-4 mb-12 max-w-4xl mx-auto">
          {/* Left Book */}
          <div className="cursor-pointer flex-shrink-0 transform rotate-[-8deg] hover:rotate-[-4deg] hover:scale-110 transition-all duration-300">
            <Image
              src="/images/harry-potter.jpg"
              alt="Harry Potter"
              width={192}
              height={256}
              className="object-contain rounded-lg shadow-2xl"
              style={{ width: 'auto', height: '290px' }}
            />
          </div>

          {/* Center Book  */}
          <div className="cursor-pointer flex-shrink-0 z-10 hover:scale-110 transition-all duration-300">
            <Image
              src="/images/mythology.jpg"
              alt="Mythology"
              width={224}
              height={320}
              className="shadow-2xl object-contain"
              style={{ width: 'auto', height: '320px' }}
            />
          </div>

          {/* Right Book */}
          <div className="cursor-pointer flex-shrink-0 transform rotate-[8deg] hover:rotate-[4deg] hover:scale-110 transition-all duration-300">
            <Image
              src="/images/hobbit.jpg"
              alt="The Hobbit"
              width={192}
              height={256}
              className="object-contain shadow-2xl"
              style={{ width: 'auto', height: '290px' }}
            />
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search for books, authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-[#01579B] focus:ring-4 focus:ring-blue-100 outline-none text-gray-700 transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">📚</div>
            <p className="text-2xl font-bold text-gray-800">{books.length}</p>
            <p className="text-sm text-gray-500">Total Books</p>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-2xl font-bold text-green-600">{books.filter(b => b.status === 'ready').length}</p>
            <p className="text-sm text-gray-500">Available</p>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">📖</div>
            <p className="text-2xl font-bold text-orange-600">{books.filter(b => b.status === 'borrowed').length}</p>
            <p className="text-sm text-gray-500">Borrowed</p>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">⭐</div>
            <p className="text-2xl font-bold text-indigo-600">New</p>
            <p className="text-sm text-gray-500">Arrivals</p>
          </div>
        </div>

        {/* Books Section Header */}
        <div id="books" className="flex justify-between items-center mb-6">

          <div>
            <h3 className="text-2xl font-bold text-gray-800">Browse Books</h3>
            <p className="text-gray-500">{filteredBooks.length} books available</p>
          </div>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {filteredBooks.map((book) => (
            <div 
              key={book.id} 
              onClick={() => {
                setSelectedBook(book);
                setShowDetailModal(true);
              }}
              className="group bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-xl hover:border-[#01579B]/20 transition-all duration-300 cursor-pointer"
            >
              
              {/* Book Cover */}
              <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl mb-4 overflow-hidden aspect-[2/3]">
                <img
                  src={book.cover_image}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Status Badge */}
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    book.status === 'ready' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-red-500 text-white'
                  }`}>
                    {book.status === 'ready' ? '✓' : '✕'}
                  </span>
                </div>
              </div>

              {/* Book Info */}
              <h4 className="font-bold text-sm text-gray-800 mb-1 truncate group-hover:text-[#01579B] transition-colors">
                {book.title}
              </h4>
              <p className="text-xs text-gray-500 truncate mb-2">{book.author}</p>
              
              {/* Category Tag */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">{book.category}</span>
                <svg className="w-4 h-4 text-[#01579B] opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>

            </div>
          ))}
        </div>

        {/* halaman kosong kalo bukunya ga ketemu*/}
        {filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No books found</h3>
            <p className="text-gray-500">Try adjusting your search query</p>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center">
          <p className="text-gray-500 text-sm">© 2025 Phorium Library</p>
        </div>
      </footer>

      {/* Detail Modal */}
      {showDetailModal && selectedBook && (
        <DetailBookModal
          book={selectedBook}
          onClose={() => setShowDetailModal(false)}
          onSuccess={()=> {
            loadBooks();
          }}
        />
      )}
    </div>
  );
}
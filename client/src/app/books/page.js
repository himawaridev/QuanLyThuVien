"use client";
import { useEffect, useState, useCallback } from "react";
import api from "@/lib/axios";
import BookCard from "@/components/books/BookCard"; // Import Component đã tách
import Button from "@/components/ui/Button"; // Import Button UI Kit
import { Input } from "@/components/ui/Input"; // Import Input UI Kit

export default function BooksPage() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const fetchBooks = useCallback(async (pageNumber, searchQuery, isReset = false) => {
        if (loading) return;
        setLoading(true);
        try {
            const LIMIT = 10;
            const res = await api.get(
                `/books?page=${pageNumber}&limit=${LIMIT}&search=${searchQuery}`,
            );
            const newBooks = res.data.books || [];

            setHasMore(newBooks.length >= LIMIT);

            setBooks((prevBooks) => {
                if (isReset) return newBooks;
                const existingIds = new Set(prevBooks.map((b) => b._id));
                const uniqueNewBooks = newBooks.filter((b) => !existingIds.has(b._id));
                return [...prevBooks, ...uniqueNewBooks];
            });
        } catch (error) {
            console.error("Lỗi tải sách:", error);
        } finally {
            setLoading(false);
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Debounce Search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setPage(1);
            setHasMore(true);
            fetchBooks(1, search, true);
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [search, fetchBooks]);

    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchBooks(nextPage, search, false);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
            <main className="max-w-[1400px] mx-auto px-4 py-12">
                {/* --- HEADER --- */}
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 tracking-tight">
                        Kho Sách Đồ Sộ
                    </h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed mb-8">
                        Tìm kiếm và khám phá hàng ngàn đầu sách lập trình & công nghệ.
                    </p>

                    <div className="max-w-xl mx-auto relative group z-10">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                        <div className="relative">
                            <Input
                                placeholder="Nhập tên sách, tác giả..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-slate-900/90 backdrop-blur-xl border-slate-700 text-lg py-4 pl-6 pr-12 rounded-xl shadow-2xl"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl grayscale opacity-50 pointer-events-none">
                                🔍
                            </span>
                        </div>
                    </div>
                </div>

                {/* --- LIST BOOKS --- */}
                {books.length > 0 ? (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                            {books.map((book) => (
                                <BookCard key={book._id} book={book} />
                            ))}
                        </div>

                        {hasMore && (
                            <div className="mt-12 text-center pb-10">
                                <Button
                                    onClick={handleLoadMore}
                                    loading={loading}
                                    className="px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30 text-base"
                                >
                                    {loading ? "Đang tải thêm..." : "Xem thêm sách"}
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    !loading && (
                        <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                            <div className="text-6xl mb-4 grayscale opacity-30">📚</div>
                            <p className="text-slate-400 text-lg font-bold">
                                Không tìm thấy cuốn sách nào
                            </p>
                        </div>
                    )
                )}
            </main>
        </div>
    );
}

"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";

import DashboardStats from "@/components/admin/DashboardStats";
import BookTable from "@/components/admin/BookTable";
import LoanTable from "@/components/admin/LoanTable";
import TransactionTable from "@/components/admin/TransactionTable";
import BookModal from "@/components/admin/BookModal";

// Dữ liệu mẫu (Giữ nguyên)
const SAMPLE_BOOKS = [
    {
        title: "Nhà Giả Kim",
        author: "Paulo Coelho",
        category: "Văn học",
        publisher: "NXB Văn Học",
        publishedYear: 2020,
        pageCount: 228,
        copiesCount: 5,
        image: "https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1483412266i/865.jpg",
    },
    {
        title: "Đắc Nhân Tâm",
        author: "Dale Carnegie",
        category: "Kỹ năng sống",
        publisher: "NXB Trẻ",
        publishedYear: 2019,
        pageCount: 320,
        copiesCount: 3,
        image: "https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1449557769i/49294.jpg",
    },
    {
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Công nghệ thông tin",
        publisher: "Pearson",
        publishedYear: 2008,
        pageCount: 464,
        copiesCount: 2,
        image: "https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1436202607i/3735293.jpg",
    },
    // ... bạn có thể để thêm sách mẫu ở đây
];

export default function AdminPage() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [stats, setStats] = useState({ users: 0, books: 0, loans: 0, revenue: 0 });
    const [data, setData] = useState({ books: [], loans: [], transactions: [] });
    const [showBookModal, setShowBookModal] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);

    const fetchData = async () => {
        try {
            const [resBooks, resLoans, resTrans] = await Promise.all([
                api.get("/books"),
                api.get("/loans/all"),
                api.get("/transactions/all"),
            ]);
            const booksData = resBooks.data.books || resBooks.data;
            setData({ books: booksData, loans: resLoans.data, transactions: resTrans.data });
            const revenue = resTrans.data
                .filter((t) => t.status === "success" && t.type === "deposit")
                .reduce((sum, t) => sum + t.amount, 0);
            setStats({
                books: booksData.length,
                loans: resLoans.data.filter((l) => l.status === "borrowed").length,
                transactions: resTrans.data.length,
                revenue,
            });
        } catch (error) {
            console.error("Lỗi data", error);
        }
    };
    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateBook = async (bookForm) => {
        try {
            const copies = Array.from({ length: parseInt(bookForm.copiesCount) || 1 }).map(
                (_, i) => ({
                    copyId: `BOOK-${Date.now()}-${i}`,
                    status: "available",
                    location: bookForm.location,
                }),
            );
            await api.post("/books", { ...bookForm, copies });
            toast.success("Thêm sách thành công!");
            setShowBookModal(false);
            fetchData();
        } catch (error) {
            toast.error("Lỗi thêm sách");
        }
    };

    const handleSeedData = async () => {
        if (!confirm("Thêm sách mẫu vào kho?")) return;
        setIsSeeding(true);
        try {
            for (const book of SAMPLE_BOOKS) {
                const copies = Array.from({ length: book.copiesCount }).map((_, i) => ({
                    copyId: `SEED-${Math.floor(Math.random() * 10000)}-${i}`,
                    status: "available",
                    location: "Kệ A1",
                }));
                await api.post("/books", { ...book, copies });
            }
            toast.success("Đã thêm dữ liệu mẫu!");
            fetchData();
        } catch {
            toast.error("Lỗi seed");
        } finally {
            setIsSeeding(false);
        }
    };

    // TABS CONFIG
    const tabs = [
        { id: "dashboard", label: "📊 Tổng quan" },
        { id: "books", label: "📚 Quản lý Sách" },
        { id: "loans", label: "📜 Mượn / Trả" },
        { id: "transactions", label: "💰 Tài chính" },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500 selection:text-white">
            {/* Lưu ý: Navbar hiện tại đang nền trắng, bạn có thể cần sửa Navbar sau để đồng bộ tối */}
            <div className="max-w-7xl mx-auto p-4 md:p-8">
                {/* MENU TABS DARK MODE */}
                <div className="flex gap-2 mb-8 bg-slate-900 p-1.5 rounded-2xl shadow-lg border border-slate-800 overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                                activeTab === tab.id
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 translate-y-[-1px]"
                                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* CONTENT AREA */}
                <div className="animate-fade-in">
                    {activeTab === "dashboard" && <DashboardStats stats={stats} />}
                    {activeTab === "books" && (
                        <BookTable
                            books={data.books}
                            onOpenModal={() => setShowBookModal(true)}
                            onSeedData={handleSeedData}
                            isSeeding={isSeeding}
                        />
                    )}
                    {activeTab === "loans" && (
                        <LoanTable loans={data.loans} onRefresh={fetchData} />
                    )}
                    {activeTab === "transactions" && (
                        <TransactionTable transactions={data.transactions} onRefresh={fetchData} />
                    )}
                </div>
            </div>
            {showBookModal && (
                <BookModal onClose={() => setShowBookModal(false)} onSubmit={handleCreateBook} />
            )}
        </div>
    );
}

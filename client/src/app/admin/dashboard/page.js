"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";

// --- IMPORT COMPONENTS ADMIN ---
import DashboardStats from "@/components/admin/DashboardStats";
import BookTable from "@/components/admin/BookTable";
import LoanTable from "@/components/admin/LoanTable";
import TransactionTable from "@/components/admin/TransactionTable";
import BookModal from "@/components/admin/BookModal";
import AnalyticsChart from "@/components/admin/AnalyticsChart";
import ActionCenter from "@/components/admin/ActionCenter";
import ReputationTool from "@/components/admin/ReputationTool";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [showBookModal, setShowBookModal] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [editingBook, setEditingBook] = useState(null);

    // State dữ liệu
    const [data, setData] = useState({
        books: [],
        users: [],
        loans: [],
        transactions: [],
    });

    const [stats, setStats] = useState({
        books: 0,
        loans: 0,
        revenue: 0,
        transactions: 0,
    });

    // --- HÀM LOAD DỮ LIỆU ---
    const fetchData = async () => {
        try {
            const results = await Promise.allSettled([
                api.get("/books?limit=1000"),
                api.get("/users"),
                api.get("/loans/all"),
                api.get("/transactions/all"),
            ]);

            const getData = (result) => (result.status === "fulfilled" ? result.value.data : []);

            const booksData = getData(results[0]);
            const usersData = getData(results[1]);
            const loansData = getData(results[2]);
            const transData = getData(results[3]);

            const books = booksData.books || booksData || [];
            const users = usersData || [];
            const loans = loansData || [];
            const transactions = transData || [];

            setData({ books, users, loans, transactions });

            const revenue = transactions
                .filter((t) => t.status === "success" && t.type === "deposit")
                .reduce((sum, t) => sum + t.amount, 0);

            setStats({
                books: books.length,
                loans: loans.filter((l) => l.status === "borrowed").length,
                revenue,
                transactions: transactions.length,
            });
        } catch (error) {
            console.error("Lỗi hệ thống:", error);
            toast.error("Lỗi tải dữ liệu Dashboard.");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // --- CÁC HÀM XỬ LÝ KHÁC ---
    const handleSeedData = async () => {
        setIsSeeding(true);
        try {
            const SAMPLE_BOOKS = [
                {
                    title: "Nhà Giả Kim",
                    author: "Paulo Coelho",
                    category: ["Văn học"],
                    publisher: "NXB Văn Học",
                    publishedYear: 2020,
                    pageCount: 228,
                    copiesCount: 5,
                    image: "https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1483412266i/865.jpg",
                },
            ];
            await api.post("/books/seed", SAMPLE_BOOKS);
            toast.success("Đã nhập dữ liệu mẫu!");
            fetchData();
        } catch (error) {
            toast.error("Lỗi nhập dữ liệu mẫu");
        } finally {
            setIsSeeding(false);
        }
    };

    const handleSaveBook = async (formData, id) => {
        try {
            if (id) {
                await api.put(`/books/${id}`, formData);
                toast.success("Cập nhật sách thành công!");
            } else {
                await api.post("/books", formData);
                toast.success("Thêm sách mới thành công!");
            }
            setShowBookModal(false);
            setEditingBook(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi lưu sách");
        }
    };

    const openEditModal = (book) => {
        setEditingBook(book);
        setShowBookModal(true);
    };

    const openCreateModal = () => {
        setEditingBook(null);
        setShowBookModal(true);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* HEADER */}
                <div className="mb-8 flex flex-col md:flex-row justify-between items-end gap-4 animate-fade-in-up">
                    <div>
                        <h1 className="text-3xl font-extrabold text-white mb-2 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent w-fit">
                            Admin Dashboard
                        </h1>
                        <p className="text-slate-400">Quản lý toàn bộ hoạt động thư viện</p>
                    </div>

                    <button
                        onClick={fetchData}
                        className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition font-medium bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20 active:scale-95"
                    >
                        {/* Icon SVG thay thế emoji nếu cần, hoặc để trống */}
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            ></path>
                        </svg>
                        Làm mới dữ liệu
                    </button>
                </div>

                {/* ACTION CENTER */}
                <ActionCenter
                    transactions={data.transactions}
                    loans={data.loans}
                    onChangeTab={setActiveTab}
                />

                {/* TABS NAVIGATION - ĐÃ BỎ ICON EMOJI */}
                <div className="flex gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar border-b border-slate-800">
                    {[
                        { id: "dashboard", label: "Tổng quan" },
                        { id: "books", label: "Kho sách" },
                        { id: "loans", label: "Mượn trả" },
                        { id: "transactions", label: "Tài chính" },
                        { id: "tools", label: "Tiện ích" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 rounded-t-xl font-bold transition-all text-sm whitespace-nowrap border-t border-x ${
                                activeTab === tab.id
                                    ? "bg-slate-800 text-indigo-400 border-slate-700 relative top-[1px] z-10"
                                    : "bg-transparent text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800/30"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* CONTENT AREA */}
                <div className="animate-fade-in min-h-[500px]">
                    {activeTab === "dashboard" && (
                        <>
                            <DashboardStats stats={stats} />
                            <div className="mt-8">
                                <AnalyticsChart
                                    transactions={data.transactions}
                                    loans={data.loans}
                                />
                            </div>
                        </>
                    )}

                    {activeTab === "books" && (
                        <BookTable
                            books={data.books}
                            onOpenModal={openCreateModal}
                            onEdit={openEditModal}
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

                    {activeTab === "tools" && (
                        <div className="py-10">
                            <ReputationTool />
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL */}
            {showBookModal && (
                <BookModal
                    onClose={() => setShowBookModal(false)}
                    onSubmit={handleSaveBook}
                    initialData={editingBook}
                />
            )}
        </div>
    );
}

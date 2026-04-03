"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import LoanCard from "@/components/LoanCard";
import ConfirmModal from "@/components/ConfirmModal"; // Sử dụng Modal chuẩn của dự án

export default function MyLoansPage() {
    const { user } = useAuth();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("current"); // 'current' | 'history'

    // State quản lý Modal trả sách
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [isReturning, setIsReturning] = useState(false);

    const fetchLoans = async () => {
        try {
            setLoading(true);
            const res = await api.get("/loans/my-loans");
            setLoans(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách mượn:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    // Mở modal xác nhận
    const handleReturnClick = (loan) => {
        setSelectedLoan(loan);
        setShowReturnModal(true);
    };

    // Thực hiện trả sách
    const executeReturn = async () => {
        if (!selectedLoan) return;

        setIsReturning(true);
        try {
            await api.post("/loans/return-online", { loanId: selectedLoan._id });
            toast.success("Đã trả sách thành công!");

            // Cập nhật state local (chuyển trạng thái sang returned)
            setLoans((prevLoans) =>
                prevLoans.map((loan) =>
                    loan._id === selectedLoan._id
                        ? { ...loan, status: "returned", returnedAt: new Date() }
                        : loan,
                ),
            );
            setShowReturnModal(false);
            setSelectedLoan(null);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi trả sách");
        } finally {
            setIsReturning(false);
        }
    };

    // Phân loại danh sách
    const currentLoans = loans.filter((l) => l.status === "borrowed" || l.status === "overdue");
    const historyLoans = loans.filter((l) => l.status === "returned" || l.status === "lost");

    // Hàm render danh sách (dùng chung cho cả 2 tab)
    const renderList = (list, isHistory) => {
        if (list.length === 0) {
            return (
                <div className="text-center py-24 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800 animate-fade-in">
                    <div className="text-7xl mb-6 grayscale opacity-20">📚</div>
                    <p className="text-slate-400 text-lg font-medium">
                        {isHistory
                            ? "Bạn chưa có lịch sử trả sách nào."
                            : "Tủ sách của bạn đang trống."}
                    </p>
                    {!isHistory && (
                        <Link
                            href="/"
                            className="text-teal-400 hover:text-teal-300 hover:underline mt-4 inline-block font-bold transition text-lg"
                        >
                            🔍 Đi tìm sách ngay
                        </Link>
                    )}
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
                {list.map((loan) => (
                    <LoanCard
                        key={loan._id}
                        loan={loan}
                        isHistory={isHistory}
                        onReturn={handleReturnClick}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-6xl mx-auto px-6 py-12">
                {/* Header */}
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">
                        Tủ Sách Cá Nhân
                    </h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
                        Quản lý sách bạn đang mượn và theo dõi lịch sử đọc sách của mình.
                    </p>
                </div>

                {/* Tabs Navigation */}
                <div className="flex justify-center gap-2 md:gap-8 border-b border-slate-800 mb-10 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab("current")}
                        className={`pb-4 px-6 text-base font-bold transition whitespace-nowrap border-b-2 ${
                            activeTab === "current"
                                ? "text-indigo-400 border-indigo-400"
                                : "text-slate-500 border-transparent hover:text-slate-300"
                        }`}
                    >
                        📖 Đang mượn ({currentLoans.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("history")}
                        className={`pb-4 px-6 text-base font-bold transition whitespace-nowrap border-b-2 ${
                            activeTab === "history"
                                ? "text-indigo-400 border-indigo-400"
                                : "text-slate-500 border-transparent hover:text-slate-300"
                        }`}
                    >
                        📜 Lịch sử ({historyLoans.length})
                    </button>
                </div>

                {/* Main Content */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : activeTab === "current" ? (
                    renderList(currentLoans, false)
                ) : (
                    renderList(historyLoans, true)
                )}
            </div>

            {/* Global Confirm Modal */}
            <ConfirmModal
                isOpen={showReturnModal}
                onClose={() => setShowReturnModal(false)}
                onConfirm={executeReturn}
                title="Xác nhận trả sách"
                message={
                    <span>
                        Bạn có chắc chắn muốn trả cuốn sách{" "}
                        <strong className="text-white">{selectedLoan?.book?.title}</strong> không?
                    </span>
                }
                isLoading={isReturning}
                confirmText="Đồng ý trả"
                confirmColor="primary" // (Nếu ConfirmModal hỗ trợ màu sắc, nếu không nó sẽ dùng mặc định)
            />
        </div>
    );
}

"use client";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";
import RejectModal from "@/components/admin/RejectModal";

export default function TransactionTable({ transactions, onRefresh }) {
    // State Modal
    const [selectedTxId, setSelectedTxId] = useState(null);
    const [showApprove, setShowApprove] = useState(false);
    const [showReject, setShowReject] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Helpers
    const openApprove = (id) => {
        setSelectedTxId(id);
        setShowApprove(true);
    };
    const openReject = (id) => {
        setSelectedTxId(id);
        setShowReject(true);
    };

    // Xử lý Duyệt
    const processApprove = async () => {
        setIsLoading(true);
        try {
            await api.put(`/transactions/${selectedTxId}/approve`, { status: "success" });
            toast.success("Đã duyệt giao dịch!");
            onRefresh();
            setShowApprove(false);
        } catch (error) {
            toast.error("Lỗi duyệt giao dịch");
        } finally {
            setIsLoading(false);
        }
    };

    // Xử lý Từ chối
    const processReject = async (reason) => {
        setIsLoading(true);
        try {
            const note = reason || "Thông tin không hợp lệ";
            await api.put(`/transactions/${selectedTxId}/reject`, { status: "failed", note });
            toast.error("Đã từ chối giao dịch");
            onRefresh();
            setShowReject(false);
        } catch (error) {
            toast.error("Lỗi từ chối giao dịch");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl animate-fade-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                    <span>💰</span> Lịch sử Giao dịch
                </h3>
                <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs font-bold">
                    Tổng: {transactions.length} GD
                </span>
            </div>

            {/* List Giao dịch */}
            <div className="p-4 space-y-3">
                {transactions.length > 0 ? (
                    transactions.map((t) => {
                        const isDeposit = t.type === "deposit";
                        const isSuccess = t.status === "success";
                        const isPending = t.status === "pending";

                        // FIX: Logic hiển thị nội dung (Fallback nếu description trống)
                        const displayDescription = t.description
                            ? t.description
                            : isDeposit
                              ? `Nạp tiền vào ví qua ${t.method || "Cổng thanh toán"}`
                              : `Thanh toán dịch vụ`;

                        return (
                            <div
                                key={t._id}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-4 hover:border-indigo-500/50 transition duration-300 group"
                            >
                                {/* 1. Icon & User */}
                                <div className="flex items-center gap-4 w-full md:w-[30%]">
                                    <div
                                        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-lg ${isDeposit ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}
                                    >
                                        {isDeposit ? "📥" : "💸"}
                                    </div>
                                    <div className="min-w-0 overflow-hidden">
                                        <p className="font-bold text-slate-200 truncate">
                                            {t.user?.name || "Người dùng ẩn"}
                                        </p>
                                        <p className="text-xs text-slate-500 truncate">
                                            {t.user?.email}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">
                                                {t.code ? `#${t.code.slice(-6)}` : "NO-CODE"}
                                            </span>
                                            <span className="text-[10px] text-slate-500 uppercase font-bold">
                                                {t.method}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Nội dung (Đã Fix lỗi trống) */}
                                <div className="w-full md:w-[40%] px-2">
                                    <p className="text-xs text-slate-400 mb-1 font-bold uppercase tracking-wider">
                                        Nội dung
                                    </p>
                                    <p className="text-sm text-slate-300 bg-slate-900/50 px-3 py-2 rounded-lg border border-slate-800 italic truncate">
                                        "{displayDescription}"
                                    </p>
                                    <p className="text-[10px] text-slate-500 mt-1 text-right">
                                        {new Date(t.createdAt).toLocaleString("vi-VN")}
                                    </p>
                                </div>

                                {/* 3. Số tiền & Action */}
                                <div className="w-full md:w-[30%] flex flex-col items-end gap-2">
                                    <p
                                        className={`text-xl font-bold font-mono ${isDeposit ? "text-emerald-400" : "text-red-400"}`}
                                    >
                                        {isDeposit ? "+" : "-"}
                                        {new Intl.NumberFormat("vi-VN").format(t.amount)}đ
                                    </p>

                                    {isPending ? (
                                        <div className="flex gap-2 mt-1">
                                            <button
                                                onClick={() => openReject(t._id)}
                                                className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition text-xs font-bold"
                                            >
                                                Từ chối
                                            </button>
                                            <button
                                                onClick={() => openApprove(t._id)}
                                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition text-xs font-bold"
                                            >
                                                Duyệt
                                            </button>
                                        </div>
                                    ) : (
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${isSuccess ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}
                                        >
                                            {isSuccess ? "✅ Hoàn thành" : "❌ Đã hủy"}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/30">
                        <p>Chưa có giao dịch nào.</p>
                    </div>
                )}
            </div>

            {/* Modals */}
            <ConfirmModal
                isOpen={showApprove}
                onClose={() => setShowApprove(false)}
                onConfirm={processApprove}
                title="Duyệt giao dịch"
                message="Xác nhận đã nhận được tiền?"
                isLoading={isLoading}
            />
            <RejectModal
                isOpen={showReject}
                onClose={() => setShowReject(false)}
                onConfirm={processReject}
                isLoading={isLoading}
            />
        </div>
    );
}

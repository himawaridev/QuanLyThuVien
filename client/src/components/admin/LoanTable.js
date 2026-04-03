"use client";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";

export default function LoanTable({ loans, onRefresh }) {
    const [selectedLoanId, setSelectedLoanId] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleReturnClick = (id) => {
        setSelectedLoanId(id);
        setShowConfirm(true);
    };

    const processReturn = async () => {
        setIsLoading(true);
        try {
            await api.put(`/loans/return`, { loanId: selectedLoanId });
            toast.success("Đã trả sách thành công!");
            onRefresh();
            setShowConfirm(false);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi trả sách");
        } finally {
            setIsLoading(false);
        }
    };

    const getDaysOverdue = (dueDate) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = today - due;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    return (
        <div className="animate-fade-in bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-white text-lg">Quản lý Mượn Trả</h3>
                <span className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs font-bold">
                    Tổng: {loans.length} phiếu
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="p-4 font-bold border-b border-slate-800">Người mượn</th>
                            <th className="p-4 font-bold border-b border-slate-800">
                                Thông tin sách
                            </th>
                            <th className="p-4 font-bold border-b border-slate-800">Thời gian</th>
                            <th className="p-4 font-bold border-b border-slate-800 text-center">
                                Trạng thái
                            </th>
                            <th className="p-4 font-bold border-b border-slate-800 text-right">
                                Hành động
                            </th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-slate-800">
                        {loans.length > 0 ? (
                            loans.map((loan) => {
                                const isOverdue =
                                    getDaysOverdue(loan.dueDate) > 0 && loan.status === "borrowed";
                                const isReturned = loan.status === "returned";

                                return (
                                    <tr
                                        key={loan._id}
                                        className="hover:bg-slate-800/50 transition group"
                                    >
                                        {/* Người mượn */}
                                        <td className="p-4 align-top">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={
                                                        loan.user?.avatar ||
                                                        "https://placehold.co/100?text=U"
                                                    }
                                                    alt="User"
                                                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                                                />
                                                <div>
                                                    <p className="font-bold text-white">
                                                        {loan.user?.name || "Unknown"}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {loan.user?.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Sách */}
                                        <td className="p-4 align-top">
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-14 bg-slate-800 rounded border border-slate-700 overflow-hidden flex-shrink-0">
                                                    <img
                                                        src={
                                                            loan.book?.image ||
                                                            "https://placehold.co/40x60?text=Book"
                                                        }
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="max-w-[200px]">
                                                    <p className="font-bold text-slate-200 line-clamp-2">
                                                        {loan.book?.title || "Sách đã xóa"}
                                                    </p>
                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {loan.book?.author}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Thời gian */}
                                        <td className="p-4 align-top text-slate-300">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs text-slate-500">
                                                    Mượn:{" "}
                                                    {new Date(loan.borrowDate).toLocaleDateString(
                                                        "vi-VN",
                                                    )}
                                                </span>
                                                <span
                                                    className={`text-xs ${isOverdue ? "text-red-400 font-bold" : "text-slate-500"}`}
                                                >
                                                    Hạn:{" "}
                                                    {new Date(loan.dueDate).toLocaleDateString(
                                                        "vi-VN",
                                                    )}
                                                </span>
                                                {isOverdue && (
                                                    <span className="text-[10px] text-red-500 font-bold animate-pulse">
                                                        Quá hạn {getDaysOverdue(loan.dueDate)} ngày
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Trạng thái (ĐÃ BỎ ICON) */}
                                        <td className="p-4 align-middle text-center">
                                            {isReturned ? (
                                                <span className="inline-block px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                                                    Đã trả
                                                </span>
                                            ) : (
                                                <span className="inline-block px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-bold border border-amber-500/20">
                                                    Đang mượn
                                                </span>
                                            )}
                                        </td>

                                        {/* Hành động */}
                                        <td className="p-4 align-middle text-right">
                                            {!isReturned && (
                                                <button
                                                    onClick={() => handleReturnClick(loan._id)}
                                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition shadow-lg shadow-indigo-500/20"
                                                >
                                                    Trả sách
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-slate-500 italic">
                                    Chưa có dữ liệu.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ConfirmModal
                isOpen={showConfirm}
                onClose={() => setShowConfirm(false)}
                onConfirm={processReturn}
                title="Xác nhận trả sách"
                message="Xác nhận người dùng đã trả sách?"
                isLoading={isLoading}
            />
        </div>
    );
}

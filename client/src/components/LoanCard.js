"use client";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function LoanCard({ loan, isHistory, onReturn }) {
    // Tính toán ngày tháng
    const borrowDate = new Date(loan.createdAt || loan.borrowDate).toLocaleDateString("vi-VN");
    // Ngày hẹn trả (hoặc hạn trả)
    const dueDateObj = new Date(loan.dueDate || loan.returnDate);
    const dueDateStr = dueDateObj.toLocaleDateString("vi-VN");

    // Logic Quá hạn: Nếu chưa trả (status = borrowed) và ngày hiện tại > hạn trả
    const isOverdue = new Date() > dueDateObj && loan.status === "borrowed";

    // Ngày thực trả (nếu có)
    const realReturnDate =
        loan.status === "returned"
            ? new Date(loan.updatedAt || loan.returnedAt).toLocaleDateString("vi-VN")
            : null;

    // Badge trạng thái
    const renderStatusBadge = () => {
        if (loan.status === "returned") {
            return (
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600 font-bold uppercase tracking-wider">
                    Đã trả
                </span>
            );
        }
        if (loan.status === "lost") {
            return (
                <span className="text-[10px] px-2 py-0.5 rounded bg-gray-500/20 text-gray-400 border border-gray-500/30 font-bold uppercase tracking-wider">
                    Đã mất
                </span>
            );
        }
        if (isOverdue || loan.status === "overdue") {
            return (
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 font-bold animate-pulse uppercase tracking-wider">
                    Quá hạn
                </span>
            );
        }
        return (
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold uppercase tracking-wider">
                Đang mượn
            </span>
        );
    };

    return (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-indigo-500/50 transition duration-300 group flex flex-col shadow-lg h-full hover:-translate-y-1">
            <div className="flex p-4 gap-4 flex-1">
                {/* Ảnh bìa sách */}
                <div className="w-24 h-32 flex-shrink-0 rounded-lg shadow-lg border border-slate-700 overflow-hidden bg-slate-800 relative">
                    <img
                        src={loan.book?.image || "https://placehold.co/100x150?text=No+Image"}
                        alt={loan.book?.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                        <h3
                            className="font-bold text-white line-clamp-2 mb-2 text-base leading-snug"
                            title={loan.book?.title}
                        >
                            {loan.book?.title || "Sách đã bị xóa khỏi hệ thống"}
                        </h3>
                        <div className="mb-2">{renderStatusBadge()}</div>
                    </div>

                    {/* Thông tin ngày tháng */}
                    <div className="text-xs space-y-1.5 border-t border-slate-800 pt-2 text-slate-400">
                        <p className="flex justify-between">
                            <span>Ngày mượn:</span>
                            <span className="text-slate-200 font-medium">{borrowDate}</span>
                        </p>

                        {!isHistory ? (
                            <p className="flex justify-between items-center">
                                <span>Hạn trả:</span>
                                <span
                                    className={`font-bold ${isOverdue ? "text-red-400" : "text-emerald-400"}`}
                                >
                                    {dueDateStr}
                                </span>
                            </p>
                        ) : (
                            <p className="flex justify-between items-center">
                                <span>Ngày trả:</span>
                                <span className="text-slate-200 font-medium">
                                    {realReturnDate || "---"}
                                </span>
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="bg-slate-950/50 p-3 border-t border-slate-800 flex justify-end items-center mt-auto">
                {!isHistory && loan.status !== "returned" ? (
                    <Button
                        onClick={() => onReturn(loan)}
                        className="text-xs h-9 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20"
                    >
                        Trả sách
                    </Button>
                ) : (
                    <div className="text-xs text-slate-500 flex items-center gap-1 cursor-default select-none bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span className="text-emerald-500 font-bold">✓</span> Đã hoàn tất
                    </div>
                )}
            </div>
        </div>
    );
}

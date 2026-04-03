"use client";
import { useState } from "react";

export default function RejectModal({ isOpen, onClose, onConfirm, isLoading }) {
    const [reason, setReason] = useState("");

    if (!isOpen) return null;

    const handleSubmit = () => {
        onConfirm(reason);
        setReason(""); // Reset sau khi gửi
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-red-900/50 shadow-2xl overflow-hidden animate-scale-up">
                {/* Header */}
                <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                    <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white">Từ chối giao dịch</h3>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <p className="text-slate-300 text-sm">
                        Vui lòng nhập lý do từ chối để thông báo cho người dùng:
                    </p>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="VD: Nội dung chuyển khoản sai, chưa nhận được tiền..."
                        rows="3"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition text-sm resize-none"
                        autoFocus
                    ></textarea>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-5 py-2.5 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="px-5 py-2.5 rounded-xl font-bold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 transition transform active:scale-95 flex items-center gap-2 disabled:opacity-70"
                    >
                        {isLoading && (
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        )}
                        Xác nhận từ chối
                    </button>
                </div>
            </div>
        </div>
    );
}

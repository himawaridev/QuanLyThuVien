"use client";
import { useEffect } from "react";

export default function AlertModal({ isOpen, onClose, title, message, type = "info" }) {
    // Đóng khi nhấn ESC
    useEffect(() => {
        const handleEsc = (e) => e.key === "Escape" && onClose();
        if (isOpen) window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Cấu hình màu sắc icon dựa trên type
    const icons = {
        success: { color: "text-emerald-500", bg: "bg-emerald-500/10", char: "✓" },
        error: { color: "text-red-500", bg: "bg-red-500/10", char: "✕" },
        warning: { color: "text-yellow-500", bg: "bg-yellow-500/10", char: "!" },
        info: { color: "text-blue-500", bg: "bg-blue-500/10", char: "i" },
    };
    const style = icons[type] || icons.info;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-scale-up relative z-10">
                <div className="p-6 text-center">
                    <div
                        className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4 ${style.bg} ${style.color} border border-current opacity-80`}
                    >
                        <span className="text-xl font-bold">{style.char}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{message}</p>
                </div>
                <div className="p-4 bg-slate-950/50 border-t border-slate-800">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-white transition shadow-lg"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}

"use client";
import { useState, useRef, useEffect } from "react";
import Button from "@/components/ui/Button";

export default function CommentInput({
    user,
    onSubmit,
    placeholder = "Viết bình luận...",
    autoFocus = false,
    initialValue = "",
    onCancel = null,
}) {
    const [content, setContent] = useState(initialValue);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        if (autoFocus && inputRef.current) {
            inputRef.current.focus();
        }
    }, [autoFocus]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setLoading(true);
        await onSubmit(content);
        setLoading(false);
        setContent("");
    };

    return (
        <div className="flex gap-3 animate-fade-in w-full">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-700 overflow-hidden flex-shrink-0 border border-slate-600">
                <img
                    src={user?.avatar || "https://placehold.co/100?text=Me"}
                    alt="User Avatar"
                    className="w-full h-full object-cover"
                />
            </div>
            <form onSubmit={handleSubmit} className="flex-1 relative">
                <div className="relative">
                    <textarea
                        ref={inputRef}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder={placeholder}
                        rows={1}
                        // Tự động co giãn height nếu cần (logic đơn giản là rows=1 + css resize)
                        className="w-full bg-slate-800 text-slate-200 rounded-2xl px-4 py-3 text-sm outline-none placeholder-slate-500 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition resize-none custom-scrollbar min-h-[46px]"
                        style={{ height: "auto" }}
                        onInput={(e) => {
                            e.target.style.height = "auto";
                            e.target.style.height = e.target.scrollHeight + "px";
                        }}
                    />
                    <div className="absolute right-2 bottom-1.5 flex gap-2">
                        {onCancel && (
                            <button
                                type="button"
                                onClick={onCancel}
                                className="p-1.5 text-slate-500 hover:text-white transition text-xs font-bold"
                            >
                                Hủy
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={!content.trim() || loading}
                            className={`p-1.5 rounded-full transition-all duration-200 ${
                                content.trim()
                                    ? "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transform hover:scale-105"
                                    : "bg-slate-700 text-slate-500 cursor-not-allowed"
                            }`}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="w-4 h-4"
                            >
                                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

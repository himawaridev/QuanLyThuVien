"use client";
import { useState } from "react";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Link from "next/link"; // ✅ Đã import

// Bộ icon cảm xúc
const REACTIONS = [
    { type: "like", icon: "👍", label: "Thích" },
    { type: "love", icon: "❤️", label: "Yêu" },
    { type: "haha", icon: "😂", label: "Haha" },
    { type: "wow", icon: "😮", label: "Wow" },
    { type: "sad", icon: "😢", label: "Buồn" },
    { type: "angry", icon: "😡", label: "Phẫn nộ" },
];

export default function ReviewItem({ review, refreshReviews, isBlog = false }) {
    const { user } = useAuth();

    // State cho Reply
    const [showReplyInput, setShowReplyInput] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [submittingReply, setSubmittingReply] = useState(false);

    // State cho Reaction Menu
    const [showReactionMenu, setShowReactionMenu] = useState(false);

    // --- 1. XỬ LÝ XÓA REVIEW ---
    const handleDelete = async () => {
        if (!confirm("Bạn có chắc muốn xóa bình luận này không? Hành động không thể hoàn tác."))
            return;

        try {
            await api.delete(`/reviews/${review._id}`);
            toast.success("Đã xóa bình luận thành công");
            refreshReviews(); // Load lại danh sách cha
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi xóa bình luận");
        }
    };

    // --- 2. XỬ LÝ REACTION ---
    const handleReact = async (type) => {
        if (!user) return toast.error("Vui lòng đăng nhập để thả cảm xúc!");
        try {
            await api.post(`/reviews/${review._id}/react`, { type });
            setShowReactionMenu(false);
            refreshReviews();
        } catch (error) {
            console.error(error);
        }
    };

    // --- 3. XỬ LÝ REPLY ---
    const handleReply = async (e) => {
        e.preventDefault();
        if (!user) return toast.error("Vui lòng đăng nhập để trả lời!");
        if (!replyText.trim()) return;

        setSubmittingReply(true);
        try {
            await api.post(`/reviews/${review._id}/reply`, { comment: replyText });
            toast.success("Đã trả lời!");
            setReplyText("");
            setShowReplyInput(false);
            refreshReviews();
        } catch (error) {
            toast.error("Lỗi khi gửi câu trả lời");
        } finally {
            setSubmittingReply(false);
        }
    };

    // --- LOGIC HIỂN THỊ ---
    const canDelete = user && (user._id === review.user?._id || user.role === "admin");
    const myReaction = review.reactions?.find((r) => r.user === user?._id);

    return (
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 mb-4 hover:border-indigo-500/30 transition group animate-fade-in">
            <div className="flex gap-4">
                {/* AVATAR (Có Link Profile) */}
                <Link href={`/profile/${review.user?._id}`} className="flex-shrink-0">
                    <img
                        src={review.user?.avatar || "https://placehold.co/50?text=User"}
                        alt={review.user?.name}
                        className="w-10 h-10 rounded-full border border-slate-600 object-cover hover:opacity-80 transition"
                    />
                </Link>

                {/* CONTENT */}
                <div className="flex-1 min-w-0">
                    {/* HEADER: Tên + Sao + Thời gian + Nút Xóa */}
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2">
                                {/* TÊN USER (Có Link Profile) */}
                                <Link
                                    href={`/profile/${review.user?._id}`}
                                    className="font-bold text-slate-200 text-sm md:text-base hover:text-indigo-400 hover:underline transition"
                                >
                                    {review.user?.name || "Người dùng ẩn danh"}
                                </Link>

                                {/* Chỉ hiện sao nếu không phải là Blog */}
                                {!isBlog && review.rating > 0 && (
                                    <span className="flex text-yellow-400 text-xs">
                                        {"★".repeat(review.rating)}
                                        <span className="text-slate-600">
                                            {"★".repeat(5 - review.rating)}
                                        </span>
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {new Date(review.createdAt).toLocaleDateString("vi-VN", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </p>
                        </div>

                        {/* 🗑️ NÚT XÓA (Chỉ hiện khi có quyền) */}
                        {canDelete && (
                            <button
                                onClick={handleDelete}
                                className="text-slate-600 hover:text-red-500 hover:bg-red-500/10 p-1.5 rounded-lg transition opacity-0 group-hover:opacity-100"
                                title="Xóa bình luận này"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* BODY: Nội dung Comment */}
                    <p className="text-slate-300 mt-2 text-sm leading-relaxed whitespace-pre-line">
                        {review.comment}
                    </p>

                    {/* FOOTER: Reactions & Reply Button */}
                    <div className="flex items-center gap-4 mt-3 relative">
                        {/* Nút Reaction */}
                        <div className="relative">
                            <button
                                onClick={() => setShowReactionMenu(!showReactionMenu)}
                                className={`text-xs font-bold flex items-center gap-1 transition ${
                                    myReaction
                                        ? "text-pink-400"
                                        : "text-slate-500 hover:text-slate-300"
                                }`}
                            >
                                {myReaction
                                    ? REACTIONS.find((r) => r.type === myReaction.type)?.icon
                                    : "👍"}
                                {myReaction ? "Đã thích" : "Thích"}
                            </button>

                            {/* Popup chọn cảm xúc */}
                            {showReactionMenu && (
                                <div className="absolute bottom-full left-0 mb-2 bg-slate-800 border border-slate-600 rounded-full shadow-xl flex gap-1 p-1 z-10 animate-fade-in-up">
                                    {REACTIONS.map((r) => (
                                        <button
                                            key={r.type}
                                            onClick={() => handleReact(r.type)}
                                            className="hover:scale-125 transition text-lg p-1"
                                            title={r.label}
                                        >
                                            {r.icon}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Nút Reply */}
                        <button
                            onClick={() => setShowReplyInput(!showReplyInput)}
                            className="text-xs font-bold text-slate-500 hover:text-indigo-400 transition flex items-center gap-1"
                        >
                            💬 Trả lời
                        </button>

                        {/* Hiển thị số lượng reaction */}
                        {review.reactions?.length > 0 && (
                            <div className="flex items-center gap-1 text-xs text-slate-500 ml-auto bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                                <span>{review.reactions.length}</span>
                                <span>❤️</span>
                            </div>
                        )}
                    </div>

                    {/* --- KHU VỰC TRẢ LỜI (NESTED) --- */}

                    {/* Form nhập Reply */}
                    {showReplyInput && (
                        <form onSubmit={handleReply} className="mt-3 flex gap-2 animate-fade-in">
                            <input
                                type="text"
                                placeholder="Viết câu trả lời..."
                                className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                autoFocus
                            />
                            <button
                                type="submit"
                                disabled={submittingReply}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg text-xs font-bold transition disabled:opacity-50"
                            >
                                Gửi
                            </button>
                        </form>
                    )}

                    {/* Danh sách các câu trả lời (Replies) */}
                    {review.replies?.length > 0 && (
                        <div className="mt-3 pl-4 border-l-2 border-slate-700 space-y-3">
                            {review.replies.map((reply, idx) => (
                                <div key={idx} className="bg-slate-800/30 p-3 rounded-lg">
                                    <div className="flex items-center gap-2 mb-1">
                                        {/* TÊN USER REPLY (Có Link Profile) */}
                                        <Link
                                            href={`/profile/${reply.user?._id}`}
                                            className="font-bold text-slate-300 text-xs hover:text-indigo-400 hover:underline transition"
                                        >
                                            {reply.user?.name || "Người dùng"}
                                        </Link>
                                        <span className="text-[10px] text-slate-500">
                                            {new Date(reply.createdAt).toLocaleDateString("vi-VN")}
                                        </span>
                                    </div>
                                    <p className="text-slate-400 text-sm">{reply.comment}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

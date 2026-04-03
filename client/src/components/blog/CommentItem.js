"use client";
import Link from "next/link";
import { useState } from "react";
import CommentInput from "@/components/ui/CommentInput"; // Tái sử dụng Input

export default function CommentItem({
    comment,
    user,
    onLike,
    onDelete,
    onReply,
    onLikeReply,
    onDeleteReply,
}) {
    // State cục bộ để quản lý việc hiển thị khung reply cho comment này
    const [isReplying, setIsReplying] = useState(false);
    const [replyingToUser, setReplyingToUser] = useState(null);

    const handleInitReply = (targetUser = null) => {
        setIsReplying(true);
        setReplyingToUser(targetUser);
    };

    const handleCancelReply = () => {
        setIsReplying(false);
        setReplyingToUser(null);
    };

    const handleSubmitReply = (content) => {
        const targetUserName = replyingToUser ? replyingToUser.name : "";
        onReply(comment._id, content, targetUserName);
        setIsReplying(false);
        setReplyingToUser(null);
    };

    // Component con nội bộ để hiển thị nội dung (tránh lặp code giữa Cha và Con)
    const ContentBubble = ({ item, isReply = false }) => {
        // Kiểm tra an toàn để tránh lỗi "user not found" nếu backend chưa kịp trả về
        const author = item.user || {};
        const authorName = author.name || "Người dùng ẩn";
        const authorAvatar = author.avatar || "https://placehold.co/100?text=U";
        const authorId = author._id; // Nếu undefined thì Link sẽ lỗi, cần check

        return (
            <div className="flex gap-3 group">
                <Link
                    href={authorId ? `/profile/${authorId}` : "#"}
                    className={`${isReply ? "w-6 h-6 mt-1" : "w-8 h-8 md:w-10 md:h-10"} rounded-full bg-slate-700 overflow-hidden flex-shrink-0 cursor-pointer border border-slate-600 hover:border-indigo-500 transition`}
                >
                    <img
                        src={authorAvatar}
                        className="w-full h-full object-cover"
                        alt={authorName}
                    />
                </Link>

                <div className="flex-1">
                    {/* Bong bóng nội dung */}
                    <div className="bg-slate-800/80 px-4 py-3 rounded-2xl rounded-tl-none inline-block border border-slate-700/50 hover:border-slate-600 transition min-w-[150px] relative">
                        <Link
                            href={authorId ? `/profile/${authorId}` : "#"}
                            className="font-bold text-white text-[13px] cursor-pointer hover:underline block mb-1"
                        >
                            {authorName}
                        </Link>
                        <p className="text-slate-200 text-[14px] leading-snug break-words whitespace-pre-wrap">
                            {isReply && item.replyToUser && (
                                <span className="text-indigo-400 font-bold mr-1">
                                    @{item.replyToUser}
                                </span>
                            )}
                            {item.content}
                        </p>

                        {/* Số like */}
                        {item.likes?.length > 0 && (
                            <div className="absolute -bottom-2 right-1 bg-slate-700 rounded-full px-1.5 py-0.5 text-[10px] text-white shadow flex items-center gap-0.5 border border-slate-600 select-none">
                                <span>❤️</span> {item.likes.length}
                            </div>
                        )}
                    </div>

                    {/* Actions Bar */}
                    <div className="flex items-center gap-3 mt-1.5 ml-2 text-[11px] text-slate-500 font-medium select-none">
                        <span className="text-slate-600">
                            {new Date(item.createdAt).toLocaleDateString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>

                        <button
                            onClick={() =>
                                isReply ? onLikeReply(comment._id, item._id) : onLike(comment._id)
                            }
                            className={`hover:text-indigo-400 transition font-semibold ${item.likes?.includes(user?._id) ? "text-indigo-400" : ""}`}
                        >
                            Thích
                        </button>

                        <button
                            onClick={() => handleInitReply(author)}
                            className="hover:text-white transition font-semibold"
                        >
                            Phản hồi
                        </button>

                        {(user?._id === authorId || user?.role === "admin") && (
                            <button
                                onClick={() =>
                                    isReply
                                        ? onDeleteReply(comment._id, item._id)
                                        : onDelete(comment._id)
                                }
                                className="hover:text-red-400 transition text-slate-500"
                            >
                                Xóa
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="animate-fade-in">
            {/* 1. Comment Gốc */}
            <ContentBubble item={comment} isReply={false} />

            {/* 2. Danh sách Replies */}
            {comment.replies?.length > 0 && (
                <div className="mt-3 space-y-3 pl-4 border-l-2 border-slate-800 ml-4 md:ml-5">
                    {comment.replies.map((reply) => (
                        <ContentBubble key={reply._id} item={reply} isReply={true} />
                    ))}
                </div>
            )}

            {/* 3. Khung nhập Reply (Chỉ hiện khi bấm Phản hồi) */}
            {isReplying && (
                <div className="mt-3 pl-4 md:pl-14 animate-fade-in">
                    <CommentInput
                        user={user}
                        onSubmit={handleSubmitReply}
                        autoFocus={true}
                        onCancel={handleCancelReply}
                        placeholder={
                            replyingToUser
                                ? `Trả lời @${replyingToUser.name}...`
                                : "Viết phản hồi công khai..."
                        }
                        initialValue={replyingToUser ? `@${replyingToUser.name} ` : ""}
                    />
                </div>
            )}
        </div>
    );
}

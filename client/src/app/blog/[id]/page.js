"use client";
import { useEffect, useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Link from "next/link";

// UI Kit & Components
import BackButton from "@/components/ui/BackButton";
import EditButton from "@/components/ui/EditButton";
import ConfirmModal from "@/components/ConfirmModal";
import ReactionButton from "@/components/ui/ReactionButton";
import CommentInput from "@/components/ui/CommentInput";
import EmptyState from "@/components/ui/EmptyState";
import ImageModal from "@/components/blog/ImageModal";
import ImageGrid from "@/components/blog/ImageGrid";
import CommentList from "@/components/blog/CommentList";
import EditBlogModal from "@/components/blog/EditBlogModal";

export default function BlogDetailPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const { user } = useAuth();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showAllComments, setShowAllComments] = useState(false);

    // State Modal
    const [deleteCommentId, setDeleteCommentId] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(null);

    const fetchBlog = async () => {
        try {
            const res = await api.get(`/blogs/${id}`);
            setBlog(res.data);
        } catch (error) {
            toast.error("Không tìm thấy bài viết");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchBlog();
    }, [id]);

    // --- ACTIONS ---
    const handleReaction = async () => {
        if (!user) return toast.error("Vui lòng đăng nhập");
        try {
            const res = await api.put(`/blogs/${id}/react`, { type: "like" });
            setBlog((prev) => ({ ...prev, reactions: res.data }));
        } catch (error) {
            toast.error("Lỗi tương tác");
        }
    };

    const handleAddComment = async (content) => {
        if (!user) return toast.error("Vui lòng đăng nhập");
        try {
            const res = await api.post(`/blogs/${id}/comment`, { content });
            setBlog((prev) => ({ ...prev, comments: res.data }));
            setShowAllComments(true);
            toast.success("Đã gửi bình luận");
        } catch (error) {
            toast.error("Lỗi gửi bình luận");
        }
    };

    const handleReply = async (commentId, content, replyToUser) => {
        if (!user) return toast.error("Vui lòng đăng nhập");
        try {
            const res = await api.post(`/blogs/${id}/comments/${commentId}/reply`, {
                content,
                replyToUser,
            });
            setBlog((prev) => ({ ...prev, comments: res.data }));
            toast.success("Đã trả lời");
        } catch (error) {
            toast.error("Lỗi trả lời");
        }
    };

    const handleLikeComment = async (commentId) => {
        if (!user) return toast.error("Vui lòng đăng nhập");
        try {
            const res = await api.put(`/blogs/${id}/comments/${commentId}/like`);
            setBlog((prev) => ({ ...prev, comments: res.data }));
        } catch (error) {
            toast.error("Lỗi like bình luận");
        }
    };

    // 👇 HÀM MỚI: LIKE REPLY
    const handleLikeReply = async (commentId, replyId) => {
        if (!user) return toast.error("Vui lòng đăng nhập");
        try {
            const res = await api.put(`/blogs/${id}/comments/${commentId}/replies/${replyId}/like`);
            setBlog((prev) => ({ ...prev, comments: res.data }));
        } catch (error) {
            toast.error("Lỗi like câu trả lời");
        }
    };

    // 👇 HÀM MỚI: DELETE REPLY
    const handleDeleteReply = async (commentId, replyId) => {
        if (!confirm("Bạn có chắc muốn xóa câu trả lời này?")) return;
        try {
            const res = await api.delete(`/blogs/${id}/comments/${commentId}/replies/${replyId}`);
            setBlog((prev) => ({ ...prev, comments: res.data }));
            toast.success("Đã xóa câu trả lời");
        } catch (error) {
            toast.error("Lỗi xóa câu trả lời");
        }
    };

    const handleProcessDeleteComment = async () => {
        if (!deleteCommentId) return;
        try {
            const res = await api.delete(`/blogs/${id}/comments/${deleteCommentId}`);
            setBlog((prev) => ({ ...prev, comments: res.data }));
            toast.success("Đã xóa bình luận");
            setDeleteCommentId(null);
        } catch (error) {
            toast.error("Lỗi xóa");
        }
    };

    const handleUpdateSuccess = (updatedBlog) => {
        setBlog(updatedBlog);
    };

    const displayImages = blog?.images?.length > 0 ? blog.images : blog?.image ? [blog.image] : [];
    const handleNextImage = useCallback(() => {
        if (displayImages) setSelectedImageIndex((prev) => (prev + 1) % displayImages.length);
    }, [displayImages]);
    const handlePrevImage = useCallback(() => {
        if (displayImages)
            setSelectedImageIndex(
                (prev) => (prev - 1 + displayImages.length) % displayImages.length,
            );
    }, [displayImages]);

    if (loading)
        return (
            <div className="min-h-screen bg-slate-950 flex justify-center items-center text-white">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
            </div>
        );
    if (!blog)
        return (
            <div className="min-h-screen bg-slate-950 text-white flex justify-center items-center">
                Bài viết không tồn tại
            </div>
        );

    const isLiked =
        user && blog.reactions?.some((r) => r.user === user._id || r.user._id === user._id);
    const commentsToDisplay = showAllComments ? blog.comments : blog.comments?.slice(0, 2) || [];
    const hiddenCommentsCount = (blog.comments?.length || 0) - commentsToDisplay.length;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <ImageModal
                images={displayImages}
                selectedIndex={selectedImageIndex}
                onClose={() => setSelectedImageIndex(null)}
                onNext={handleNextImage}
                onPrev={handlePrevImage}
            />

            <div className="max-w-[680px] mx-auto pt-6 px-4 md:px-0">
                <div className="flex items-center mb-6 gap-4">
                    <BackButton />
                    <span className="text-lg font-bold text-slate-300">Bài viết</span>
                </div>

                <div className="bg-slate-900 rounded-xl shadow-xl border border-slate-800 mb-6 flex flex-col relative overflow-hidden">
                    <div className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link
                                href={`/profile/${blog.author?._id}`}
                                className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden border border-slate-600 flex-shrink-0 cursor-pointer"
                            >
                                <img
                                    src={blog.author?.avatar || "https://placehold.co/100?text=U"}
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div>
                                <Link
                                    href={`/profile/${blog.author?._id}`}
                                    className="font-bold text-white text-[15px] hover:underline block"
                                >
                                    {blog.author?.name}
                                </Link>
                                <div className="text-slate-400 text-[12px] flex items-center gap-1">
                                    <span>
                                        {new Date(blog.createdAt).toLocaleDateString("vi-VN", {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </span>
                                    <span>•</span>
                                    <span>🌎</span>
                                </div>
                            </div>
                        </div>

                        {user && (user._id === blog.author?._id || user.role === "admin") && (
                            <EditButton onClick={() => setShowEditModal(true)} />
                        )}
                    </div>

                    <div className="px-4 pb-3 text-[15px] leading-relaxed whitespace-pre-line text-slate-200">
                        <h1 className="font-bold text-xl text-white mb-2">{blog.title}</h1>
                        <div className={!isExpanded ? "line-clamp-6" : ""}>{blog.content}</div>
                        {blog.content.length > 300 && (
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="text-indigo-400 hover:text-indigo-300 font-bold mt-1 text-sm hover:underline"
                            >
                                {isExpanded ? "Thu gọn" : "Xem thêm"}
                            </button>
                        )}
                    </div>

                    <div className="w-full bg-black relative z-0">
                        <ImageGrid images={displayImages} onImageClick={setSelectedImageIndex} />
                    </div>

                    <div className="relative z-10 bg-slate-900 border-t border-slate-800 p-3">
                        <div className="flex items-center justify-between text-slate-400 text-sm mb-3 px-1">
                            <div className="flex items-center gap-1">
                                {blog.reactions?.length > 0 && (
                                    <span>❤️ {blog.reactions.length}</span>
                                )}
                            </div>
                            <div
                                className="flex gap-4 cursor-pointer hover:text-white"
                                onClick={() => setShowAllComments(true)}
                            >
                                {blog.comments?.length || 0} bình luận • {blog.views} xem
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                            <div className="flex justify-center">
                                <ReactionButton
                                    isLiked={isLiked}
                                    count={blog.reactions?.length || 0}
                                    onClick={handleReaction}
                                    showCount={false}
                                    size="md"
                                />
                            </div>

                            <button
                                onClick={() => setShowAllComments(true)}
                                className="flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-sm transition"
                            >
                                💬 Bình luận
                            </button>
                            <button className="flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-sm transition">
                                🔗 Chia sẻ
                            </button>
                        </div>
                    </div>

                    <div className="border-t border-slate-800 px-4 py-4 bg-slate-900 relative z-10">
                        {hiddenCommentsCount > 0 && (
                            <button
                                onClick={() => setShowAllComments(true)}
                                className="text-slate-500 font-bold text-sm hover:text-indigo-400 mb-4"
                            >
                                Xem thêm {hiddenCommentsCount} bình luận trước...
                            </button>
                        )}

                        <div className="mb-6">
                            <CommentInput
                                user={user}
                                onSubmit={handleAddComment}
                                placeholder="Viết bình luận công khai..."
                            />
                        </div>

                        {blog.comments?.length > 0 ? (
                            <CommentList
                                comments={commentsToDisplay}
                                user={user}
                                onLike={handleLikeComment}
                                onDelete={(id) => setDeleteCommentId(id)}
                                onReply={handleReply}
                                // 👇 Đảm bảo đã truyền 2 props này
                                onLikeReply={handleLikeReply}
                                onDeleteReply={handleDeleteReply}
                            />
                        ) : (
                            <div className="py-4">
                                <EmptyState message="Chưa có bình luận nào" icon="💬" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={!!deleteCommentId}
                onClose={() => setDeleteCommentId(null)}
                onConfirm={handleProcessDeleteComment}
                title="Xóa bình luận"
                message="Bạn có chắc muốn xóa bình luận này không?"
                confirmColor="danger"
            />

            <EditBlogModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                post={blog}
                onUpdate={handleUpdateSuccess}
            />
        </div>
    );
}

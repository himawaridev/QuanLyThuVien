"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import BlogCard from "@/components/blog/BlogCard";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import ConfirmModal from "@/components/ConfirmModal";

export default function BlogPage() {
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // State Xóa
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [postToDelete, setPostToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const res = await api.get("/blogs");
            setPosts(res.data);
        } catch (error) {
            console.error("Lỗi tải bài viết:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    // Xử lý khi bấm nút xóa trên Card
    const handleDeleteClick = (postId) => {
        setPostToDelete(postId);
        setShowDeleteModal(true);
    };

    // Xử lý xác nhận xóa
    const handleConfirmDelete = async () => {
        if (!postToDelete) return;
        setIsDeleting(true);
        try {
            await api.delete(`/blogs/${postToDelete}`);
            toast.success("Đã xóa bài viết");
            setPosts((prev) => prev.filter((p) => p._id !== postToDelete));
            setShowDeleteModal(false);
            setPostToDelete(null);
        } catch (error) {
            toast.error("Lỗi khi xóa bài");
        } finally {
            setIsDeleting(false);
        }
    };

    const filteredPosts = posts.filter(
        (post) =>
            post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            post.tags?.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-7xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12 animate-fade-in-up">
                    <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent mb-4">
                        Góc Chia Sẻ & Review
                    </h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        Nơi chia sẻ kiến thức, review sách và kết nối cộng đồng.
                    </p>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-10">
                    <div className="relative w-full md:max-w-md">
                        <Input
                            placeholder="🔍 Tìm kiếm bài viết..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 py-3"
                        />
                    </div>

                    {user && (
                        <Link href="/blog/create">
                            {/* 👇 ĐÃ SỬA: Thay Emoji bằng SVG Icon & căn chỉnh Flex */}
                            <Button className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-500 hover:to-blue-500 shadow-lg shadow-teal-500/20 px-6 py-3 flex items-center gap-2 font-bold">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2.5}
                                    stroke="currentColor"
                                    className="w-5 h-5"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 4.5v15m7.5-7.5h-15"
                                    />
                                </svg>
                                Viết bài mới
                            </Button>
                        </Link>
                    )}
                </div>

                {/* List Posts */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
                    </div>
                ) : filteredPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredPosts.map((post) => (
                            <BlogCard
                                key={post._id}
                                post={post}
                                user={user}
                                onDelete={handleDeleteClick}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                        <div className="text-6xl mb-4 grayscale opacity-30">📭</div>
                        <h3 className="text-2xl font-bold text-slate-300 mb-2">
                            Chưa có bài viết nào
                        </h3>
                        <p className="text-slate-500 mb-6">
                            Hãy là người đầu tiên chia sẻ kiến thức với cộng đồng!
                        </p>
                        {user ? (
                            <Link
                                href="/blog/create"
                                className="text-teal-400 font-bold hover:underline"
                            >
                                + Tạo bài viết ngay
                            </Link>
                        ) : (
                            <Link href="/login" className="text-teal-400 font-bold hover:underline">
                                Đăng nhập để viết bài
                            </Link>
                        )}
                    </div>
                )}
            </div>

            {/* Modal Xác nhận Xóa */}
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleConfirmDelete}
                title="Xác nhận xóa bài viết"
                message="Bạn có chắc chắn muốn xóa bài viết này không? Hành động này không thể hoàn tác."
                isLoading={isDeleting}
                confirmText="Xóa ngay"
            />
        </div>
    );
}

"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EditButton from "@/components/ui/EditButton";
import DeleteButton from "@/components/ui/DeleteButton";

const PLACEHOLDER_IMAGE = "https://placehold.co/600x400?text=Blog";
const PLACEHOLDER_AVATAR = "https://placehold.co/100?text=U";

export default function BlogCard({ post, user, onDelete }) {
    const router = useRouter();

    // Kiểm tra quyền: Là tác giả HOẶC là Admin
    const isAuthor = user && (user._id === post.author?._id || user.role === "admin");

    // Xử lý content tóm tắt
    const summary = post.content?.replace(/<[^>]+>/g, "").substring(0, 150) + "...";
    const dateStr = new Date(post.createdAt).toLocaleDateString("vi-VN");

    // 👇 SỬA LỖI HIỂN THỊ ẢNH Ở ĐÂY:
    // Ưu tiên lấy ảnh đầu tiên trong mảng 'images'.
    // Nếu không có thì tìm 'image' (cũ), cuối cùng là placeholder.
    const displayImage =
        post.images && post.images.length > 0 ? post.images[0] : post.image || PLACEHOLDER_IMAGE;

    const handleCardClick = () => {
        router.push(`/blog/${post._id}`);
    };

    return (
        <div
            onClick={handleCardClick}
            className="group bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-teal-500/50 transition duration-300 hover:shadow-xl hover:-translate-y-2 flex flex-col h-full relative cursor-pointer"
        >
            {/* Ảnh đại diện */}
            <div className="aspect-video relative overflow-hidden bg-slate-800">
                <img
                    src={displayImage} // 👈 Dùng biến đã xử lý
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = PLACEHOLDER_IMAGE;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>

                {/* Tags */}
                <div className="absolute top-3 left-3 flex gap-2 flex-wrap z-10">
                    {post.tags?.slice(0, 2).map((tag, idx) => (
                        <span
                            key={idx}
                            className="bg-slate-900/90 text-teal-400 text-[10px] font-bold px-2 py-1 rounded backdrop-blur border border-slate-700 uppercase tracking-wider"
                        >
                            #{tag.trim()}
                        </span>
                    ))}
                </div>

                {/* Khu vực Sửa / Xóa */}
                {isAuthor && (
                    <div
                        className="absolute top-3 right-3 z-20 flex gap-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Link href={`/blog/edit/${post._id}`}>
                            <EditButton className="bg-slate-900/80 backdrop-blur" />
                        </Link>

                        <DeleteButton
                            onClick={() => onDelete(post._id)}
                            className="bg-slate-900/80 backdrop-blur"
                        />
                    </div>
                )}
            </div>

            {/* Nội dung */}
            <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-3 mb-4">
                    <img
                        src={post.author?.avatar || PLACEHOLDER_AVATAR}
                        className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                        alt=""
                    />
                    <div className="text-xs text-slate-400">
                        <p className="font-bold text-slate-200 hover:text-teal-400 transition">
                            {post.author?.name || "Ẩn danh"}
                        </p>
                        <p>{dateStr}</p>
                    </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-teal-400 transition-colors leading-snug">
                    {post.title}
                </h3>

                <p className="text-slate-400 text-sm line-clamp-3 mb-4 flex-1 leading-relaxed">
                    {summary}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-500 font-bold mt-auto">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1">👁️ {post.views || 0}</span>
                        <span className="flex items-center gap-1">
                            ❤️ {post.reactions?.length || 0}
                        </span>
                    </div>
                    <span className="text-teal-500 group-hover:translate-x-1 transition flex items-center gap-1">
                        Đọc tiếp →
                    </span>
                </div>
            </div>
        </div>
    );
}

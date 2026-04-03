"use client";
import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import BackButton from "@/components/ui/BackButton";
import { Input, Textarea } from "@/components/ui/Input";

export default function EditBlogPage({ params }) {
    // Unwrap params trong Next.js 15+
    const resolvedParams = use(params);
    const { id } = resolvedParams;

    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    const [formData, setFormData] = useState({ title: "", content: "", tags: "" });

    // State quản lý hình ảnh (Giống EditBlogModal)
    const [existingImages, setExistingImages] = useState([]); // Ảnh cũ từ server
    const [selectedFiles, setSelectedFiles] = useState([]); // File ảnh mới chọn
    const [previewUrls, setPreviewUrls] = useState([]); // Preview ảnh mới

    // 1. Fetch dữ liệu bài viết cũ
    useEffect(() => {
        const fetchPost = async () => {
            try {
                const res = await api.get(`/blogs/${id}`);
                const post = res.data;

                setFormData({
                    title: post.title,
                    content: post.content,
                    tags: Array.isArray(post.tags) ? post.tags.join(", ") : post.tags || "",
                });

                // Load ảnh cũ
                setExistingImages(post.images || (post.image ? [post.image] : []));
            } catch (error) {
                toast.error("Không tìm thấy bài viết");
                router.push("/blog");
            } finally {
                setFetching(false);
            }
        };
        if (id) fetchPost();
    }, [id, router]);

    // Cleanup URL preview
    useEffect(() => {
        return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
    }, [previewUrls]);

    // 2. Xử lý chọn ảnh mới
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + existingImages.length > 10) {
            return toast.error("Tổng số ảnh không được quá 10");
        }
        setSelectedFiles(files);
        const urls = files.map((file) => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    // 3. Xóa ảnh cũ
    const handleRemoveExistingImage = (indexToRemove) => {
        setExistingImages((prev) => prev.filter((_, i) => i !== indexToRemove));
    };

    // 4. Xóa ảnh mới chọn
    const handleRemoveNewFile = (indexToRemove) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
        URL.revokeObjectURL(previewUrls[indexToRemove]);
        setPreviewUrls((prev) => prev.filter((_, i) => i !== indexToRemove));
    };

    // 5. Submit Form
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("content", formData.content);
            data.append("tags", formData.tags);

            // Gửi danh sách ảnh cũ muốn GIỮ LẠI
            existingImages.forEach((url) => {
                data.append("keptImages", url);
            });

            // Gửi file ảnh MỚI
            selectedFiles.forEach((file) => {
                data.append("images", file);
            });

            await api.put(`/blogs/${id}`, data, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Cập nhật bài viết thành công!");
            router.push("/blog"); // Quay lại danh sách
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi cập nhật");
        } finally {
            setLoading(false);
        }
    };

    if (fetching)
        return (
            <div className="min-h-screen bg-slate-950 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-3xl mx-auto pt-10 px-6">
                <div className="flex items-center gap-4 mb-8">
                    <BackButton />
                    <h1 className="text-3xl font-extrabold text-white">Chỉnh sửa bài viết ✏️</h1>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl animate-fade-in-up"
                >
                    {/* Tiêu đề */}
                    <Input
                        label="Tiêu đề bài viết"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        className="text-lg font-bold"
                    />

                    {/* KHU VỰC QUẢN LÝ ẢNH */}
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">
                            Hình ảnh
                        </label>

                        {/* Box Upload */}
                        <div className="border-2 border-dashed border-slate-700 rounded-xl p-4 text-center hover:bg-slate-800/50 transition cursor-pointer relative mb-4 group">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                            />
                            <div className="text-slate-400 group-hover:text-indigo-400 transition-colors">
                                <span className="text-2xl block mb-1">📷</span>
                                <span className="text-sm font-bold">Thêm ảnh mới</span>
                            </div>
                        </div>

                        {/* Grid hiển thị ảnh */}
                        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                            {/* 1. Ảnh CŨ */}
                            {existingImages.map((url, idx) => (
                                <div
                                    key={`old-${idx}`}
                                    className="aspect-square rounded-lg overflow-hidden border border-slate-600 relative group"
                                >
                                    <img
                                        src={url}
                                        alt="Old"
                                        className="w-full h-full object-cover opacity-75 group-hover:opacity-100 transition"
                                    />
                                    <div className="absolute top-1 right-1 bg-black/60 text-white text-[10px] px-1 rounded backdrop-blur-sm">
                                        Cũ
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveExistingImage(idx)}
                                        className="absolute top-1 left-1 bg-red-500 hover:bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs shadow-md transition z-20"
                                        title="Xóa ảnh này"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}

                            {/* 2. Ảnh MỚI */}
                            {previewUrls.map((url, idx) => (
                                <div
                                    key={`new-${idx}`}
                                    className="aspect-square rounded-lg overflow-hidden border border-emerald-500/50 relative group shadow-lg shadow-emerald-500/10"
                                >
                                    <img
                                        src={url}
                                        alt="New"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-1 right-1 bg-emerald-600 text-white text-[10px] px-1 rounded font-bold shadow-sm">
                                        Mới
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveNewFile(idx)}
                                        className="absolute top-1 left-1 bg-red-500 hover:bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs shadow-md transition z-20"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Nội dung */}
                    <Textarea
                        label="Nội dung chi tiết"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        rows={12}
                        required
                        className="font-mono text-sm leading-relaxed"
                    />

                    {/* Tags */}
                    <Input
                        label="Tags (Cách nhau bởi dấu phẩy)"
                        value={formData.tags}
                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    />

                    {/* Actions */}
                    <Button
                        type="submit"
                        loading={loading}
                        className="w-full py-4 text-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-500/20 font-bold"
                    >
                        {loading ? "Đang lưu..." : "💾 Lưu thay đổi"}
                    </Button>
                </form>
            </div>
        </div>
    );
}

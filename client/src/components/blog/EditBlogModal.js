"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";

export default function EditBlogModal({ isOpen, onClose, post, onUpdate }) {
    const [formData, setFormData] = useState({ title: "", content: "", tags: "" });
    const [loading, setLoading] = useState(false);

    // State cho hình ảnh
    const [existingImages, setExistingImages] = useState([]); // Ảnh cũ từ server
    const [selectedFiles, setSelectedFiles] = useState([]); // File ảnh mới chọn
    const [previewUrls, setPreviewUrls] = useState([]); // Preview ảnh mới

    // Load dữ liệu khi mở modal
    useEffect(() => {
        if (post && isOpen) {
            setFormData({
                title: post.title || "",
                content: post.content || "",
                tags: Array.isArray(post.tags) ? post.tags.join(", ") : post.tags || "",
            });
            // Load ảnh cũ
            setExistingImages(post.images || (post.image ? [post.image] : []));

            // Reset ảnh mới
            setSelectedFiles([]);
            setPreviewUrls([]);
        }
    }, [post, isOpen]);

    // Cleanup URL preview
    useEffect(() => {
        return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
    }, [previewUrls]);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + existingImages.length > 10) {
            return toast.error("Tổng số ảnh không được quá 10");
        }
        setSelectedFiles(files);
        const urls = files.map((file) => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    // 👇 MỚI: Hàm xóa ảnh cũ khỏi danh sách hiển thị
    const handleRemoveExistingImage = (indexToRemove) => {
        setExistingImages((prev) => prev.filter((_, i) => i !== indexToRemove));
    };

    // 👇 MỚI: Hàm xóa ảnh mới chọn (nếu lỡ chọn nhầm)
    const handleRemoveNewFile = (indexToRemove) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
        // Xóa URL preview tương ứng
        URL.revokeObjectURL(previewUrls[indexToRemove]);
        setPreviewUrls((prev) => prev.filter((_, i) => i !== indexToRemove));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("content", formData.content);
            data.append("tags", formData.tags);

            // 1. Gửi danh sách ảnh cũ muốn GIỮ LẠI (keptImages)
            // Backend sẽ dùng danh sách này làm cơ sở, loại bỏ những ảnh không có trong list này
            existingImages.forEach((url) => {
                data.append("keptImages", url);
            });

            // 2. Gửi file ảnh MỚI
            selectedFiles.forEach((file) => {
                data.append("images", file);
            });

            const res = await api.put(`/blogs/${post._id}`, data, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Cập nhật bài viết thành công!");
            onUpdate(res.data);
            onClose();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi cập nhật bài viết");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="absolute inset-0" onClick={onClose}></div>

            <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-scale-up relative z-10 flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                    <h3 className="text-xl font-bold text-white">✏️ Chỉnh sửa bài viết</h3>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <form id="edit-form" onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Tiêu đề"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />

                        {/* KHU VỰC ẢNH */}
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">
                                Hình ảnh
                            </label>

                            {/* Nút chọn ảnh */}
                            <div className="border-2 border-dashed border-slate-700 rounded-xl p-4 text-center hover:bg-slate-800/50 transition cursor-pointer relative mb-4">
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <div className="text-slate-400">
                                    <span className="text-2xl block mb-1">📷</span>
                                    <span className="text-sm font-bold text-indigo-400">
                                        Thêm ảnh mới
                                    </span>
                                </div>
                            </div>

                            {/* Grid hiển thị ảnh */}
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                                {/* 1. Ảnh CŨ (Có nút xóa) */}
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
                                        <div className="absolute top-1 right-1 bg-black/60 text-white text-[10px] px-1 rounded">
                                            Cũ
                                        </div>

                                        {/* Nút Xóa Ảnh Cũ */}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveExistingImage(idx)}
                                            className="absolute top-1 left-1 bg-red-500 hover:bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs shadow-md transition"
                                            title="Xóa ảnh này"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}

                                {/* 2. Ảnh MỚI (Có nút xóa) */}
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
                                        <div className="absolute top-1 right-1 bg-emerald-600 text-white text-[10px] px-1 rounded font-bold">
                                            Mới
                                        </div>

                                        {/* Nút Xóa Ảnh Mới (nếu chọn nhầm) */}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveNewFile(idx)}
                                            className="absolute top-1 left-1 bg-red-500 hover:bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs shadow-md transition"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Textarea
                            label="Nội dung"
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            rows={8}
                            required
                        />
                        <Input
                            label="Tags (cách nhau bởi dấu phẩy)"
                            value={formData.tags}
                            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                        />
                    </form>
                </div>

                <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex justify-end gap-3">
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Hủy bỏ
                    </Button>
                    <Button
                        type="submit"
                        form="edit-form"
                        loading={loading}
                        className="px-6 bg-indigo-600 hover:bg-indigo-500"
                    >
                        {loading ? "Đang lưu..." : "Lưu thay đổi"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

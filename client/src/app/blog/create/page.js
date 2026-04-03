"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import BackButton from "@/components/ui/BackButton"; // ✅ Sử dụng nút Back đồng bộ
import { Input, Textarea } from "@/components/ui/Input";

export default function CreateBlogPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({ title: "", content: "", tags: "" });
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);

    // Cleanup URL khi unmount để tránh leak memory
    useEffect(() => {
        return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
    }, [previewUrls]);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 10) return toast.error("Chỉ được chọn tối đa 10 ảnh");

        // ✅ Logic gốc của bạn: Lưu mảng file và tạo mảng preview
        setSelectedFiles(files);
        const urls = files.map((file) => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.content) return toast.error("Vui lòng điền đủ thông tin!");

        setLoading(true);
        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("content", formData.content);
            data.append("tags", formData.tags);

            // ✅ Logic gốc của bạn: Gửi key "images" (số nhiều) để khớp với Backend upload.array("images")
            selectedFiles.forEach((file) => data.append("images", file));

            await api.post("/blogs", data, { headers: { "Content-Type": "multipart/form-data" } });

            toast.success("Tạo bài viết thành công!");
            router.push("/blog");
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi tạo bài viết");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-3xl mx-auto pt-10 px-6">
                {/* Header & Back Button */}
                <div className="flex items-center gap-4 mb-8">
                    {/* ✅ Thay thế nút thủ công bằng component BackButton chuẩn */}
                    <BackButton />
                    <h1 className="text-3xl font-extrabold text-white">Viết bài mới ✍️</h1>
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
                        placeholder="Nhập tiêu đề hấp dẫn..."
                        required
                        className="text-lg font-bold"
                    />

                    {/* Upload Ảnh (Logic Đa Ảnh) */}
                    <div>
                        <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">
                            Hình ảnh (Max 10)
                        </label>
                        <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center hover:bg-slate-800/50 transition cursor-pointer relative group">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFileChange}
                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                            />
                            <div className="text-slate-400 group-hover:text-slate-300 transition-colors">
                                <span className="text-2xl block mb-2">📷</span>
                                <span className="text-sm font-bold text-indigo-400">
                                    Nhấn để chọn ảnh
                                </span>
                                <span className="text-xs block mt-1">(hoặc kéo thả vào đây)</span>
                            </div>
                        </div>

                        {/* ✅ Preview Ảnh: Hiển thị lưới ảnh giống code gốc của bạn */}
                        {previewUrls.length > 0 && (
                            <div className="mt-4 grid grid-cols-4 gap-2">
                                {previewUrls.map((url, index) => (
                                    <div
                                        key={index}
                                        className="aspect-square rounded-lg overflow-hidden border border-slate-700 relative group"
                                    >
                                        <img
                                            src={url}
                                            alt={`Preview ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Nội dung */}
                    <Textarea
                        label="Nội dung chi tiết"
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        rows={12}
                        placeholder="Chia sẻ kiến thức của bạn..."
                        required
                        className="font-mono text-sm leading-relaxed"
                    />

                    {/* Tags */}
                    <Input
                        label="Tags (Cách nhau bởi dấu phẩy)"
                        value={formData.tags}
                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                        placeholder="Ví dụ: công nghệ, react, review sách..."
                    />

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        loading={loading}
                        className="w-full py-4 text-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-500/20"
                    >
                        {loading ? "Đang đăng bài..." : "🚀 Đăng bài ngay"}
                    </Button>
                </form>
            </div>
        </div>
    );
}

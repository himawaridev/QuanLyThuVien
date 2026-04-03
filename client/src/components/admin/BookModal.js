"use client";
import { useState, useEffect } from "react";

export default function BookModal({ onClose, onSubmit, initialData }) {
    const [formData, setFormData] = useState({
        title: "",
        author: "",
        image: "",
        category: "",
        publisher: "",
        publishedYear: new Date().getFullYear(),
        pageCount: 0,
        copiesCount: 1,
        description: "",
        location: "",
    });

    // Load dữ liệu khi sửa
    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                author: initialData.author || "",
                image: initialData.image || "",
                publisher: initialData.publisher || "",
                description: initialData.description || "",
                location: initialData.location || "",
                publishedYear: initialData.publishedYear || new Date().getFullYear(),
                pageCount: initialData.pageCount || 0,
                copiesCount: initialData.copiesCount || 0,
                category: Array.isArray(initialData.category)
                    ? initialData.category.join(", ")
                    : initialData.category || "",
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // 👇 HÀM XỬ LÝ UPLOAD ẢNH (MỚI THÊM LẠI)
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Đọc file dưới dạng Data URL (Base64) để hiện preview và gửi lên server
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData((prev) => ({
                    ...prev,
                    image: reader.result, // Lưu chuỗi Base64 vào state image
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitData = {
            ...formData,
            category: formData.category
                .split(",")
                .map((c) => c.trim())
                .filter((c) => c),
            publishedYear: Number(formData.publishedYear),
            pageCount: Number(formData.pageCount),
            copiesCount: Number(formData.copiesCount),
        };
        onSubmit(submitData, initialData?._id);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 w-full max-w-3xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-scale-up flex flex-col max-h-[90vh]">
                {/* HEADER */}
                <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
                    <h2 className="text-xl font-bold text-white">
                        {initialData ? "✏️ Cập nhật sách" : "📚 Thêm sách mới"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M6 18L18 6M6 6l12 12"
                            ></path>
                        </svg>
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <form id="bookForm" onSubmit={handleSubmit} className="space-y-6">
                        {/* Tên & Tác giả */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Tên sách <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                    placeholder="VD: Nhà Giả Kim"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Tác giả <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="author"
                                    required
                                    value={formData.author}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                    placeholder="VD: Paulo Coelho"
                                />
                            </div>
                        </div>

                        {/* 👇 KHU VỰC ẢNH (Link hoặc Upload) */}
                        <div className="flex gap-6 items-start">
                            <div className="flex-1 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                        Link Ảnh (URL)
                                    </label>
                                    <input
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleChange}
                                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="h-px bg-slate-800 flex-1"></div>
                                    <span className="text-xs text-slate-500 font-bold uppercase">
                                        Hoặc
                                    </span>
                                    <div className="h-px bg-slate-800 flex-1"></div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                        Upload từ máy
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-slate-400
                                        file:mr-4 file:py-2 file:px-4
                                        file:rounded-xl file:border-0
                                        file:text-xs file:font-bold
                                        file:bg-indigo-600 file:text-white
                                        hover:file:bg-indigo-500
                                        cursor-pointer bg-slate-950 border border-slate-700 rounded-xl"
                                    />
                                </div>
                            </div>

                            {/* PREVIEW ẢNH */}
                            <div className="w-32 h-44 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg relative group">
                                {formData.image ? (
                                    <>
                                        <img
                                            src={formData.image}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={(e) => (e.target.style.display = "none")}
                                        />
                                        {/* Nút xóa ảnh */}
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, image: "" })}
                                            className="absolute top-1 right-1 bg-red-600/80 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                            title="Xóa ảnh"
                                        >
                                            <svg
                                                className="w-3 h-3"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M6 18L18 6M6 6l12 12"
                                                ></path>
                                            </svg>
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-center p-2">
                                        <span className="text-2xl">🖼️</span>
                                        <p className="text-[10px] text-slate-500 mt-1">
                                            Chưa có ảnh
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Thể loại & NXB */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Thể loại
                                </label>
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                    placeholder="VD: Văn học, Kinh tế"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Nhà Xuất Bản
                                </label>
                                <input
                                    type="text"
                                    name="publisher"
                                    value={formData.publisher}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                />
                            </div>
                        </div>

                        {/* Thông tin chi tiết */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Năm XB
                                </label>
                                <input
                                    type="number"
                                    name="publishedYear"
                                    value={formData.publishedYear}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Số trang
                                </label>
                                <input
                                    type="number"
                                    name="pageCount"
                                    value={formData.pageCount}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Số lượng
                                </label>
                                <input
                                    type="number"
                                    name="copiesCount"
                                    min="0"
                                    value={formData.copiesCount}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Vị trí
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>

                        {/* Mô tả */}
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                Mô tả
                            </label>
                            <textarea
                                name="description"
                                rows="4"
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition resize-none custom-scrollbar"
                            ></textarea>
                        </div>
                    </form>
                </div>

                {/* FOOTER */}
                <div className="p-6 border-t border-slate-800 bg-slate-900 flex justify-end gap-3 sticky bottom-0 z-10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        type="submit"
                        form="bookForm"
                        className="px-6 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition transform active:scale-95"
                    >
                        {initialData ? "Lưu thay đổi" : "Thêm sách"}
                    </button>
                </div>
            </div>
        </div>
    );
}

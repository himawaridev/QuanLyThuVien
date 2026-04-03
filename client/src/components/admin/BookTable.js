"use client";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";

export default function BookTable({ books, onOpenModal, onEdit, isSeeding, onSeedData }) {
    const [searchTerm, setSearchTerm] = useState("");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [bookToDelete, setBookToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const openDeleteModal = (id, title) => {
        setBookToDelete({ id, title });
        setShowDeleteModal(true);
    };

    const processDelete = async () => {
        if (!bookToDelete) return;
        setIsDeleting(true);
        try {
            await api.delete(`/books/${bookToDelete.id}`);
            toast.success("Đã xóa sách khỏi hệ thống");
            window.location.reload();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi xóa sách");
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setBookToDelete(null);
        }
    };

    const filteredBooks = books.filter(
        (b) =>
            b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (b.category &&
                b.category.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))),
    );

    return (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden animate-fade-in">
            {/* HEADER */}
            <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-900 sticky top-0 z-10">
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* ICON SVG KHO SÁCH */}
                    <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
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
                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                            ></path>
                        </svg>
                    </div>
                    <div className="relative w-full md:w-80">
                        {/* ICON SEARCH SVG */}
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                ></path>
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Tìm tên sách, tác giả..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                    <button
                        onClick={onSeedData}
                        disabled={isSeeding}
                        className="flex-1 md:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition border border-slate-700 flex items-center justify-center gap-2"
                    >
                        {/* ICON NHẬP LIỆU */}
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                            ></path>
                        </svg>
                        {isSeeding ? "Đang xử lý..." : "Nhập mẫu"}
                    </button>
                    <button
                        onClick={onOpenModal}
                        className="flex-1 md:flex-none px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-500/20 transition transform active:scale-95 flex items-center justify-center gap-2"
                    >
                        {/* ICON PLUS */}
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 4v16m8-8H4"
                            ></path>
                        </svg>
                        Thêm sách
                    </button>
                </div>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-950/50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-800">
                            <th className="p-4 font-bold">Thông tin sách</th>
                            <th className="p-4 font-bold">Phân loại</th>
                            <th className="p-4 font-bold text-center">Tồn kho</th>
                            <th className="p-4 font-bold text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                        {filteredBooks.length > 0 ? (
                            filteredBooks.map((book) => {
                                const stock = Number(book.copiesCount) || 0;
                                let stockBadge;
                                if (stock <= 0) {
                                    stockBadge = (
                                        <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded text-[10px] font-extrabold uppercase whitespace-nowrap">
                                            Hết hàng
                                        </span>
                                    );
                                } else if (stock <= 3) {
                                    stockBadge = (
                                        <span className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-1 rounded text-[10px] font-extrabold uppercase whitespace-nowrap">
                                            Sắp hết ({stock})
                                        </span>
                                    );
                                } else {
                                    stockBadge = (
                                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded text-[10px] font-extrabold uppercase whitespace-nowrap">
                                            Sẵn có ({stock})
                                        </span>
                                    );
                                }

                                return (
                                    <tr
                                        key={book._id}
                                        className="hover:bg-slate-800/40 transition group"
                                    >
                                        <td className="p-4 align-top">
                                            <div className="flex gap-4">
                                                <div className="w-12 h-16 bg-slate-800 rounded border border-slate-700 overflow-hidden flex-shrink-0 shadow-md">
                                                    <img
                                                        src={
                                                            book.image ||
                                                            "https://placehold.co/40x60?text=No+Img"
                                                        }
                                                        alt={book.title}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) =>
                                                            (e.target.style.display = "none")
                                                        }
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p
                                                        className="font-bold text-slate-200 line-clamp-1"
                                                        title={book.title}
                                                    >
                                                        {book.title}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        {book.author}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500">
                                                        <span className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                                                            {book.publishedYear}
                                                        </span>
                                                        <span className="truncate max-w-[100px]">
                                                            {book.publisher}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 align-middle">
                                            <div className="flex flex-wrap gap-1">
                                                {book.category && book.category.length > 0 ? (
                                                    book.category.slice(0, 3).map((cat, i) => (
                                                        <span
                                                            key={i}
                                                            className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded border border-slate-700"
                                                        >
                                                            {cat}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-slate-600 text-[10px] italic">
                                                        Chưa phân loại
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="p-4 align-middle text-center">
                                            {stockBadge}
                                            {book.location && (
                                                <div className="mt-1 text-[10px] text-slate-500">
                                                    📍 {book.location}
                                                </div>
                                            )}
                                        </td>

                                        <td className="p-4 align-middle text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => onEdit(book)}
                                                    className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white rounded-lg transition border border-blue-500/20"
                                                    title="Sửa"
                                                >
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                                        ></path>
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        openDeleteModal(book._id, book.title)
                                                    }
                                                    className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition border border-red-500/20"
                                                    title="Xóa"
                                                >
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                        ></path>
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan="4"
                                    className="p-12 text-center text-slate-500 italic bg-slate-900/50"
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        {/* ICON TRỐNG - SVG */}
                                        <svg
                                            className="w-12 h-12 text-slate-700 mb-2"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                            ></path>
                                        </svg>
                                        <p>Không tìm thấy sách nào phù hợp.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={processDelete}
                title="Xác nhận xóa sách"
                message={`Cảnh báo: Bạn có chắc chắn muốn xóa vĩnh viễn cuốn sách "${bookToDelete?.title}" khỏi kho?`}
                isLoading={isDeleting}
            />
        </div>
    );
}

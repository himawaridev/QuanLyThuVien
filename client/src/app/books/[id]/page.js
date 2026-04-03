"use client";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import ReviewItem from "@/components/ReviewItem";
import Link from "next/link";

// --- 1. COMPONENT MODAL XÁC NHẬN (UI Cải tiến) ---
const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    loading,
    confirmText = "Xác nhận",
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl shadow-2xl max-w-sm w-full p-6 transform transition-all scale-100 animate-scale-up relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

                <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-indigo-500/10 mb-5 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                    <svg
                        className="h-7 w-7 text-indigo-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                        />
                    </svg>
                </div>

                <h3 className="text-xl font-bold text-white text-center mb-2">{title}</h3>
                <p className="text-slate-400 text-center mb-6 text-sm leading-relaxed px-2">
                    {message}
                </p>

                <div className="flex gap-3 justify-center">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition border border-slate-700 w-full"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 w-full"
                    >
                        {loading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                <span>Xử lý...</span>
                            </>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- 2. REVIEW SECTION (UI Cải tiến) ---
const ReviewSection = ({ bookId, user }) => {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loadingReviews, setLoadingReviews] = useState(true);

    const fetchReviews = async () => {
        try {
            const res = await api.get(`/reviews?bookId=${bookId}`);
            setReviews(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingReviews(false);
        }
    };

    useEffect(() => {
        if (bookId) fetchReviews();
    }, [bookId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return toast.error("Vui lòng đăng nhập!");
        try {
            await api.post("/reviews", { bookId, rating, comment });
            toast.success("Đánh giá thành công!");
            setComment("");
            fetchReviews();
        } catch (error) {
            toast.error("Lỗi gửi đánh giá");
        }
    };

    return (
        <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-900/5 pointer-events-none -z-10" />

            <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
                <h3 className="text-2xl font-bold flex items-center gap-3 text-white">
                    ⭐ Đánh giá từ cộng đồng{" "}
                    <span className="text-slate-500 text-lg font-normal">({reviews.length})</span>
                </h3>
            </div>

            {user && (
                <form
                    onSubmit={handleSubmit}
                    className="mb-10 bg-slate-900/50 p-1 rounded-2xl border border-slate-800 shadow-sm focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all"
                >
                    <div className="flex flex-col md:flex-row gap-2">
                        <textarea
                            className="w-full bg-transparent border-none rounded-xl p-4 text-slate-200 outline-none placeholder-slate-500 resize-none min-h-[80px]"
                            rows="3"
                            placeholder="Chia sẻ cảm nghĩ của bạn về cuốn sách này..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                        />
                        <div className="p-2 flex md:flex-col justify-end">
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 whitespace-nowrap"
                            >
                                Gửi đánh giá
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div className="space-y-6">
                {reviews.length > 0 ? (
                    reviews.map((review) => (
                        <ReviewItem
                            key={review._id}
                            review={review}
                            refreshReviews={fetchReviews}
                        />
                    ))
                ) : (
                    <div className="text-center py-10 text-slate-500 italic">
                        Chưa có đánh giá nào. Hãy là người đầu tiên!
                    </div>
                )}
            </div>
        </div>
    );
};

// --- 3. MAIN COMPONENT ---
export default function BookDetailPage({ params }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const router = useRouter();
    const { user } = useAuth();

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [modal, setModal] = useState({
        isOpen: false,
        title: "",
        message: "",
        confirmText: "Xác nhận",
        action: null,
    });

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const res = await api.get(`/books/${id}`);
                setBook(res.data);
            } catch (error) {
                toast.error("Không tìm thấy sách!");
                router.push("/");
            } finally {
                setLoading(false);
            }
        };
        fetchBook();
    }, [id, router]);

    const executeBorrow = async () => {
        setActionLoading(true);
        try {
            await api.post("/loans/borrow", { bookId: book._id });
            toast.success("Thuê sách thành công! Vui lòng đến thư viện nhận sách.");

            // 👇 CẬP NHẬT LẠI DỮ LIỆU SÁCH NGAY LẬP TỨC
            // Để số lượng "Sẵn sàng" giảm xuống ngay trên màn hình
            const res = await api.get(`/books/${id}`);
            setBook(res.data);

            // Đóng modal
            setModal((prev) => ({ ...prev, isOpen: false }));

            // Chuyển hướng (tuỳ chọn, nếu muốn ở lại trang thì bỏ dòng này)
            // router.push("/my-loans");
        } catch (error) {
            // Hiển thị lỗi từ Backend (ví dụ: "Sách này đã hết hàng")
            toast.error(error.response?.data?.message || "Lỗi khi thuê sách");
            setModal((prev) => ({ ...prev, isOpen: false }));
        } finally {
            setActionLoading(false);
        }
    };

    const executeReturn = async () => {
        setActionLoading(true);
        try {
            await api.post("/loans/return", { bookId: book._id });
            toast.success("Đã đăng ký trả sách thành công!");
            const res = await api.get(`/books/${id}`);
            setBook(res.data);
            setModal((prev) => ({ ...prev, isOpen: false }));
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi trả sách");
            setModal((prev) => ({ ...prev, isOpen: false }));
        } finally {
            setActionLoading(false);
        }
    };

    const handleBorrowClick = () => {
        if (!user) {
            toast.error("Vui lòng đăng nhập!");
            return router.push("/login");
        }
        if (!user.isVerified) {
            toast.error("⚠️ Bạn cần xác thực email trước khi mượn sách!");
            return;
        }
        setModal({
            isOpen: true,
            title: "Xác nhận thuê sách",
            message: `Bạn có chắc chắn muốn thuê cuốn "${book.title}" không?`,
            confirmText: "Đồng ý thuê",
            action: executeBorrow,
        });
    };

    const handleReturnClick = () => {
        setModal({
            isOpen: true,
            title: "Xác nhận trả sách",
            message: `Bạn muốn trả lại cuốn "${book.title}"? Hãy đảm bảo sách còn nguyên vẹn.`,
            confirmText: "Đồng ý trả",
            action: executeReturn,
        });
    };

    if (loading)
        return (
            <div className="min-h-screen bg-[#0B0F19] flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    if (!book) return null;

    const availableCopies = book.copies?.filter((c) => c.status === "available").length || 0;
    const isOutOfStock = availableCopies === 0;
    const isBorrowedByMe = book.isBorrowedByCurrentUser || false;

    return (
        <div className="min-h-screen bg-[#0B0F19] text-slate-200 pb-20 relative overflow-x-hidden selection:bg-indigo-500/30">
            {/* Background Gradients */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] opacity-50"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] opacity-30"></div>
            </div>

            <ConfirmModal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                onConfirm={modal.action}
                title={modal.title}
                message={modal.message}
                confirmText={modal.confirmText}
                loading={actionLoading}
            />

            <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">
                {/* Breadcrumb / Back */}
                <button
                    onClick={() => router.back()}
                    className="group mb-8 flex items-center gap-2 text-slate-400 hover:text-white transition-all font-medium text-sm"
                >
                    <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 group-hover:border-indigo-500/50 group-hover:bg-slate-700 transition-all">
                        ←
                    </span>
                    Quay lại thư viện
                </button>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14">
                    {/* CỘT TRÁI: ẢNH BÌA */}
                    <div className="md:col-span-4 lg:col-span-4">
                        <div className="sticky top-24 group">
                            {/* Glow effect behind image */}
                            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-xl scale-95 group-hover:scale-105 group-hover:bg-indigo-500/30 transition-all duration-500"></div>

                            <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 aspect-[2/3]">
                                <img
                                    src={
                                        book.image ||
                                        "https://placehold.co/400x600/png?text=No+Image"
                                    }
                                    alt={book.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src =
                                            "https://placehold.co/400x600/png?text=No+Image";
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                            </div>

                            {/* Nút Xem Code (Nếu có) */}
                            {book.linkedRepo && (
                                <Link
                                    href={`/repos/${book.linkedRepo._id}`}
                                    className="mt-6 flex items-center justify-center gap-3 w-full py-3.5 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 font-bold hover:bg-blue-500 hover:text-white transition-all group shadow-lg shadow-blue-500/10"
                                >
                                    <span className="text-xl group-hover:rotate-12 transition">
                                        ⚡
                                    </span>
                                    <span>Source Code ({book.linkedRepo.language})</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* CỘT PHẢI: THÔNG TIN & HÀNH ĐỘNG */}
                    <div className="md:col-span-8 lg:col-span-8 flex flex-col">
                        {/* Title & Author */}
                        <div className="mb-8">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-[1.1] tracking-tight">
                                {book.title}
                            </h1>
                            <div className="flex items-center gap-2 text-xl text-slate-300">
                                <span className="text-slate-500">bởi</span>
                                <span className="text-indigo-400 font-semibold border-b border-indigo-400/20 pb-0.5">
                                    {book.author}
                                </span>
                            </div>
                        </div>

                        {/* Metadata Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                            <div className="bg-slate-900/50 backdrop-blur-sm p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                                <span className="text-2xl">📅</span>
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                                        Xuất bản
                                    </p>
                                    <p className="font-semibold text-white">{book.publishedYear}</p>
                                </div>
                            </div>
                            <div className="bg-slate-900/50 backdrop-blur-sm p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                                <span className="text-2xl">📄</span>
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                                        Độ dài
                                    </p>
                                    <p className="font-semibold text-white">
                                        {book.pageCount} trang
                                    </p>
                                </div>
                            </div>
                            <div className="bg-slate-900/50 backdrop-blur-sm p-4 rounded-xl border border-slate-800 flex items-center gap-3 col-span-2 sm:col-span-1">
                                <span className="text-2xl">📚</span>
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                                        Thể loại
                                    </p>
                                    <p
                                        className="font-semibold text-white line-clamp-1"
                                        title={book.category?.join(", ")}
                                    >
                                        {book.category?.join(", ")}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-slate-900/30 rounded-2xl p-6 border border-white/5 mb-8">
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                <svg
                                    className="w-5 h-5 text-indigo-500"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 6h16M4 12h16M4 18h7"
                                    />
                                </svg>
                                Sơ lược nội dung
                            </h3>
                            <p className="text-slate-400 leading-relaxed text-lg">
                                {book.description || "Chưa có mô tả cho cuốn sách này."}
                            </p>
                        </div>

                        {/* ACTION CARD (Glassmorphism) */}
                        <div className="mt-auto bg-slate-800/40 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden">
                            {/* Decorative gradient inside card */}
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>

                            <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4 relative z-10">
                                <div>
                                    <p className="text-sm text-slate-400 font-medium mb-1">
                                        Trạng thái kho sách
                                    </p>
                                    <div className="flex items-center gap-2.5">
                                        <span className={`flex h-3 w-3 relative`}>
                                            <span
                                                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOutOfStock ? "bg-red-400" : "bg-emerald-400"}`}
                                            ></span>
                                            <span
                                                className={`relative inline-flex rounded-full h-3 w-3 ${isOutOfStock ? "bg-red-500" : "bg-emerald-500"}`}
                                            ></span>
                                        </span>
                                        <span
                                            className={`font-bold text-xl ${isOutOfStock ? "text-red-400" : "text-emerald-400"}`}
                                        >
                                            {isOutOfStock
                                                ? "Hết hàng"
                                                : `Sẵn sàng (${availableCopies})`}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm text-slate-400 font-medium mb-1">
                                        Vị trí
                                    </p>
                                    <p className="font-bold text-white text-lg font-mono bg-slate-950/50 px-3 py-1 rounded-lg border border-slate-700">
                                        {book.copies?.[0]?.location || "KHO-01"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 relative z-10">
                                {isBorrowedByMe ? (
                                    <button
                                        onClick={handleReturnClick}
                                        disabled={actionLoading}
                                        className="flex-1 py-4 rounded-xl font-bold text-lg bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        <svg
                                            className="w-6 h-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                            />
                                        </svg>
                                        Trả sách
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleBorrowClick}
                                        disabled={actionLoading || isOutOfStock}
                                        className={`flex-1 py-4 rounded-xl font-bold text-lg transition-all transform active:scale-[0.98] flex items-center justify-center gap-2
                                            ${
                                                isOutOfStock
                                                    ? "bg-slate-700 text-slate-500 cursor-not-allowed border border-slate-600"
                                                    : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/40 border border-white/10"
                                            }`}
                                    >
                                        {isOutOfStock ? (
                                            <>🚫 Tạm thời hết sách</>
                                        ) : (
                                            <>
                                                <svg
                                                    className="w-6 h-6"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                                    />
                                                </svg>
                                                Đăng ký mượn
                                            </>
                                        )}
                                    </button>
                                )}
                                <button className="px-5 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-400 hover:text-red-500 hover:border-red-500/50 hover:bg-red-500/10 transition flex items-center justify-center">
                                    <svg
                                        className="w-7 h-7"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                        />
                                    </svg>
                                </button>
                            </div>

                            {user && !user.isVerified && !isBorrowedByMe && !isOutOfStock && (
                                <div className="mt-4 flex items-start gap-2 text-yellow-500 text-xs bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                                    <svg
                                        className="w-4 h-4 mt-0.5 flex-shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                    <span>
                                        Lưu ý: Bạn cần xác thực email để sử dụng tính năng mượn
                                        sách.
                                    </span>
                                </div>
                            )}

                            {!isOutOfStock && !isBorrowedByMe && (
                                <p className="text-center text-xs text-slate-500 mt-4 font-medium">
                                    * Vui lòng đến thư viện nhận sách trong vòng 24h sau khi đăng
                                    ký.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <ReviewSection bookId={id} user={user} />
            </div>
        </div>
    );
}

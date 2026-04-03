"use client";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
// import Navbar from "@/components/Navbar"; 👈 ĐÃ XÓA ĐỂ TRÁNH LẶP MENU
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
// import ReviewItem from "@/components/ReviewItem";
import Link from "next/link";

// --- 1. COMPONENT MODAL XÁC NHẬN ---
const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    loading,
    confirmText = "Xác nhận",
    confirmColor = "bg-indigo-600 hover:bg-indigo-500",
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-sm w-full p-6 transform transition-all scale-100 animate-scale-up">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500/10 mb-6 border border-indigo-500/20">
                    <span className="text-3xl">🛒</span>
                </div>
                <h3 className="text-xl font-bold text-white text-center mb-2">{title}</h3>
                <p className="text-slate-400 text-center mb-8 text-sm leading-relaxed">{message}</p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-5 py-3 rounded-xl text-sm font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition border border-slate-700 flex-1"
                    >
                        Để sau
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`px-5 py-3 rounded-xl text-sm font-bold text-white transition shadow-lg flex items-center justify-center gap-2 flex-1 ${confirmColor}`}
                    >
                        {loading ? (
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- 2. REVIEW SECTION ---
const ReviewSection = ({ courseId, user }) => {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const fetchReviews = async () => {
        try {
            // const res = await api.get(`/reviews?courseId=${courseId}`);
            // setReviews(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (courseId) fetchReviews();
    }, [courseId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return toast.error("Vui lòng đăng nhập!");
        try {
            await api.post("/reviews", { courseId, rating, comment });
            toast.success("Đánh giá thành công!");
            setComment("");
            fetchReviews();
        } catch (error) {}
    };

    return (
        <div className="mt-12 bg-slate-800/50 p-6 md:p-8 rounded-3xl border border-slate-700/50">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
                ⭐ Đánh giá học viên
            </h3>
            {user && (
                <form
                    onSubmit={handleSubmit}
                    className="mb-8 bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50"
                >
                    <div className="flex gap-4">
                        <textarea
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 outline-none focus:border-indigo-500 transition"
                            rows="3"
                            placeholder="Bạn thấy khóa học này thế nào?..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 rounded-xl font-bold h-fit py-3 transition"
                        >
                            Gửi
                        </button>
                    </div>
                </form>
            )}
            <div className="text-center text-slate-500 py-4">
                Hiện chưa có đánh giá nào. Hãy là người đầu tiên!
            </div>
        </div>
    );
};

// --- 3. MAIN COMPONENT ---
export default function CourseDetailPage({ params }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const router = useRouter();
    const { user, refreshUser } = useAuth();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [modal, setModal] = useState({
        isOpen: false,
        title: "",
        message: "",
        confirmText: "",
        action: null,
    });

    const getImageUrl = (imagePath) => {
        if (!imagePath) return "https://placehold.co/600x400?text=No+Image";
        if (imagePath.startsWith("http")) return imagePath;
        return `http://localhost:4000${imagePath}`;
    };

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await api.get(`/courses/${id}`);
                setCourse(res.data);
            } catch (error) {
                toast.error("Khóa học không tồn tại!");
                router.push("/courses");
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id, router]);

    const executeEnroll = async () => {
        setActionLoading(true);
        try {
            const res = await api.post("/courses/enroll", { courseId: course._id });
            toast.success("🎉 " + res.data.message);
            await refreshUser();
            setModal({ ...modal, isOpen: false });
            window.location.reload();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi giao dịch");
            setModal({ ...modal, isOpen: false });
        } finally {
            setActionLoading(false);
        }
    };

    const handleEnrollClick = () => {
        if (!user) {
            toast.error("Vui lòng đăng nhập!");
            return router.push("/login");
        }
        setModal({
            isOpen: true,
            title: "Xác nhận thanh toán",
            message: `Bạn muốn dùng ${course.price.toLocaleString()}đ trong ví để mua khóa học "${course.title}"?`,
            confirmText: "Thanh toán ngay",
            action: executeEnroll,
        });
    };

    if (loading)
        return (
            <div className="min-h-screen bg-slate-950 flex justify-center items-center text-white">
                Đang tải...
            </div>
        );
    if (!course) return null;

    const isOwned = course.isOwned;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <ConfirmModal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                onConfirm={modal.action}
                title={modal.title}
                message={modal.message}
                confirmText={modal.confirmText}
                loading={actionLoading}
                confirmColor="bg-gradient-to-r from-indigo-600 to-purple-600"
            />

            {/* HEADER */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 py-12">
                {/* 👇 NÚT QUAY LẠI (ĐÃ THÊM VÀO ĐÂY) */}
                <div className="max-w-7xl mx-auto px-4 mb-6">
                    <Link
                        href="/courses"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl font-bold transition border border-slate-700 shadow-sm"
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
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            ></path>
                        </svg>
                        Quay lại danh sách
                    </Link>
                </div>

                <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row gap-8 items-center">
                    {/* Ảnh Thumbnail */}
                    <div className="w-full md:w-1/3 aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-600 relative group">
                        <img
                            src={getImageUrl(course.image)}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://placehold.co/600x400?text=Error";
                            }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/50">
                                <svg
                                    className="w-8 h-8 text-white ml-1"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Thông tin */}
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                            {course.title}
                        </h1>
                        <p className="text-xl text-slate-400 mb-6 max-w-2xl">
                            {course.description}
                        </p>
                        <div className="flex flex-wrap gap-4 justify-center md:justify-start items-center text-sm font-bold text-slate-300">
                            <span className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${course.instructor}&background=random`}
                                    className="w-5 h-5 rounded-full"
                                />
                                {course.instructor}
                            </span>
                            <span className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                                ⭐ 5.0
                            </span>
                            <span className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                                📅 Cập nhật mới nhất
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* CỘT TRÁI */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Source Code */}
                    {isOwned && course.linkedRepo && (
                        <div className="bg-blue-900/20 border border-blue-500/30 p-6 rounded-2xl flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    ⚡ Tài nguyên khóa học
                                </h3>
                                <p className="text-slate-400 text-sm">
                                    Toàn bộ mã nguồn thực hành.
                                </p>
                            </div>
                            <Link
                                href={`/repos/${course.linkedRepo._id}`}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition"
                            >
                                Tải Source Code
                            </Link>
                        </div>
                    )}

                    {/* Bài học */}
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-6">Nội dung khóa học</h2>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                            {course.lessons && course.lessons.length > 0 ? (
                                course.lessons.map((lesson, index) => (
                                    <div
                                        key={index}
                                        className={`p-4 border-b border-slate-800 flex items-center justify-between ${!isOwned && !lesson.isFree ? "opacity-60" : ""}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="text-slate-500 font-mono text-sm">
                                                #{index + 1}
                                            </span>
                                            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-indigo-400">
                                                <svg
                                                    className="w-5 h-5"
                                                    fill="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path d="M8 5v14l11-7z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="text-white font-medium">
                                                    {lesson.title}
                                                </h4>
                                                <p className="text-xs text-slate-500">
                                                    {lesson.duration || "10:00"}
                                                </p>
                                            </div>
                                        </div>
                                        {isOwned || lesson.isFree ? (
                                            <span className="text-emerald-400 text-xs font-bold bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                                                Học ngay
                                            </span>
                                        ) : (
                                            <span className="text-slate-500 text-xs">🔒</span>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="p-10 text-center border-dashed border-2 border-slate-800 m-4 rounded-xl">
                                    <div className="text-4xl mb-2">📭</div>
                                    <p className="text-slate-500">
                                        Giảng viên chưa cập nhật bài học nào.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* CỘT PHẢI (HÀNH ĐỘNG) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
                        {isOwned ? (
                            <div className="text-center">
                                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/50">
                                    <svg
                                        className="w-8 h-8"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M5 13l4 4L19 7"
                                        ></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Bạn đã sở hữu</h3>
                                <p className="text-slate-400 text-sm mb-6">
                                    Hãy bắt đầu hành trình chinh phục kiến thức!
                                </p>

                                <Link
                                    href={`/courses/${course._id}/learn`}
                                    className="flex items-center justify-center gap-2 w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition transform active:scale-95 mb-3"
                                >
                                    ▶️ Vào học ngay
                                </Link>
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-end gap-2 mb-6">
                                    <span className="text-4xl font-extrabold text-white">
                                        {course.price === 0
                                            ? "Miễn Phí"
                                            : course.price.toLocaleString() + "đ"}
                                    </span>
                                    {course.oldPrice > 0 && (
                                        <span className="text-slate-500 line-through text-lg mb-1">
                                            {course.oldPrice.toLocaleString()}đ
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={handleEnrollClick}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transition transform active:scale-95 mb-4"
                                >
                                    ⚡ Mua ngay
                                </button>

                                <ul className="space-y-3 text-slate-300 text-sm mb-6">
                                    <li className="flex items-center gap-2">
                                        <span className="text-emerald-400">✓</span> Sở hữu trọn đời
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="text-emerald-400">✓</span> Truy cập Source
                                        Code
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="text-emerald-400">✓</span> Hỗ trợ 24/7
                                    </li>
                                </ul>

                                {user && user.balance < course.price && (
                                    <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-center">
                                        <p className="text-red-400 text-xs mb-1">
                                            Số dư không đủ:{" "}
                                            <span className="font-mono font-bold">
                                                {user.balance.toLocaleString()}đ
                                            </span>
                                        </p>
                                        <Link
                                            href="/wallet"
                                            className="text-xs font-bold text-white bg-red-600 px-2 py-1 rounded hover:bg-red-500"
                                        >
                                            Nạp thêm ngay
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ReviewSection courseId={id} user={user} />
        </div>
    );
}

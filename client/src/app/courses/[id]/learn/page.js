"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

export default function LearningPage() {
    const params = useParams();
    const id = params?.id;
    const { user } = useAuth();
    const router = useRouter();

    const [course, setCourse] = useState(null);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [loading, setLoading] = useState(true);

    // Hàm lấy ID Youtube
    const getYouTubeId = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        if (match && match[2].length === 11) return match[2];
        if (url.length === 11) return url;
        return null;
    };

    useEffect(() => {
        if (!id) return;
        const fetchCourse = async () => {
            try {
                const res = await api.get(`/courses/${id}`);
                // Check quyền: Nếu không phải admin và chưa mua -> Đá về trang chi tiết
                if (user?.role !== "admin" && !res.data.isOwned) {
                    router.push(`/courses/${id}`);
                    return;
                }
                setCourse(res.data);
                if (res.data.lessons.length > 0) {
                    setCurrentLesson(res.data.lessons[0]);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();
    }, [id, user, router]);

    if (loading)
        return (
            <div className="h-screen w-full bg-slate-950 flex flex-col items-center justify-center gap-4 text-white">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="animate-pulse font-medium">Đang tải lớp học...</p>
            </div>
        );

    // Màn hình khi chưa có bài học
    if (!course || !course.lessons || course.lessons.length === 0) {
        return (
            <div className="h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-4">
                <div className="text-6xl mb-4">🚧</div>
                <h1 className="text-2xl font-bold text-white mb-2">Chưa có bài học nào</h1>
                <p className="text-slate-400 mb-6">Giảng viên đang cập nhật nội dung.</p>
                <Link
                    href={`/courses/${id}`}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/20"
                >
                    Quay lại trang chi tiết
                </Link>
            </div>
        );
    }

    const totalLessons = course.lessons.length;
    const currentIndex = course.lessons.findIndex((l) => l._id === currentLesson?._id);
    const progress = Math.round(((currentIndex + 1) / totalLessons) * 100);
    const videoId = currentLesson ? getYouTubeId(currentLesson.videoUrl) : null;

    return (
        <div className="flex flex-col h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
            {/* ================= HEADER (FOCUS MODE) ================= */}
            <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 lg:px-6 shrink-0 z-50 shadow-md">
                {/* 🔙 NÚT QUAY LẠI */}
                <Link
                    href={`/courses/${id}`}
                    className="flex items-center gap-3 group text-slate-400 hover:text-white transition-colors"
                    title="Quay lại trang chi tiết"
                >
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:bg-indigo-600 group-hover:border-indigo-500 group-hover:text-white transition-all shadow-sm">
                        <svg
                            className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 19l-7-7 7-7"
                            ></path>
                        </svg>
                    </div>
                    <div className="hidden md:flex flex-col">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 group-hover:text-indigo-400">
                            Quay lại
                        </span>
                        <span className="text-sm font-bold truncate max-w-[200px] text-white">
                            {course.title}
                        </span>
                    </div>
                </Link>

                {/* 📊 TIẾN ĐỘ & SOURCE CODE */}
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-xs text-slate-400 mb-1 font-medium">
                            Hoàn thành {progress}%
                        </span>
                        <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>

                    {course.linkedRepo && (
                        <Link
                            href={`/repos/${course.linkedRepo._id}`}
                            target="_blank"
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition"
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
                                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                                ></path>
                            </svg>
                            <span className="hidden md:inline">Source Code</span>
                        </Link>
                    )}
                </div>
            </header>

            {/* ================= MAIN CONTENT ================= */}
            <main className="flex-1 flex overflow-hidden">
                {/* 📺 CỘT TRÁI: VIDEO PLAYER & INFO */}
                <div className="flex-1 bg-black relative flex flex-col">
                    {/* Khu vực Video: Căn giữa, chiếm phần lớn không gian, có scroll nếu nội dung dài */}
                    <div className="flex-1 flex items-start justify-center bg-black/95 p-4 md:p-6 overflow-y-auto custom-scrollbar">
                        {currentLesson ? (
                            <div className="w-full max-w-5xl">
                                {/* 1. Khung Video */}
                                <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-800 relative group">
                                    {videoId ? (
                                        <iframe
                                            className="w-full h-full"
                                            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                            title={currentLesson.title}
                                        ></iframe>
                                    ) : (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                                            <svg
                                                className="w-16 h-16 mb-4 opacity-50"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="1.5"
                                                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                                                ></path>
                                            </svg>
                                            <p>Video không khả dụng</p>
                                        </div>
                                    )}
                                </div>

                                {/* 2. Thông tin bài học (CHỈ HIỂN THỊ 1 LẦN Ở ĐÂY) */}
                                <div className="mt-6 mb-12">
                                    {/* Tiêu đề & Metadata */}
                                    <h2 className="text-2xl font-bold text-white mb-3">
                                        {currentLesson.title}
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm mb-6">
                                        <span className="bg-slate-800 px-2.5 py-1 rounded-md text-xs border border-slate-700 font-bold text-slate-300">
                                            Bài {currentIndex + 1}
                                        </span>
                                        <span>•</span>
                                        <span>Thời lượng: {currentLesson.duration || "10:00"}</span>
                                        <span>•</span>
                                        <span className="text-emerald-400 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            Đã cập nhật
                                        </span>
                                    </div>

                                    {/* Box Mô tả Hướng dẫn */}
                                    {currentLesson.description && (
                                        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                                            <h4 className="text-xs font-bold text-indigo-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                                                <span>📖</span> Hướng dẫn bài học
                                            </h4>
                                            <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                                                {currentLesson.description}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-slate-500 mt-20">Chọn bài học để bắt đầu</div>
                        )}
                    </div>
                </div>

                {/* 📜 CỘT PHẢI: DANH SÁCH BÀI HỌC (SIDEBAR) */}
                <div className="w-80 md:w-96 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 z-10 shadow-xl">
                    <div className="p-5 border-b border-slate-800 bg-slate-900 sticky top-0 z-10">
                        <h3 className="font-bold text-white text-lg flex items-center gap-2">
                            📚 Nội dung khóa học
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{totalLessons} bài học</p>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-950/30">
                        {course.lessons.map((lesson, idx) => {
                            const isActive = currentLesson?._id === lesson._id;
                            return (
                                <div
                                    key={idx}
                                    onClick={() => setCurrentLesson(lesson)}
                                    className={`
                                        p-4 border-b border-slate-800/50 cursor-pointer transition-all duration-200 group
                                        ${
                                            isActive
                                                ? "bg-indigo-600/10 border-l-4 border-indigo-500 pl-[12px]"
                                                : "border-l-4 border-transparent hover:bg-slate-800/50 hover:border-l-slate-600"
                                        }
                                    `}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 min-w-[20px]">
                                            {isActive ? (
                                                <span className="text-indigo-400 text-xs animate-pulse">
                                                    ▶
                                                </span>
                                            ) : (
                                                <span className="text-slate-600 text-xs group-hover:text-slate-400 transition">
                                                    {idx + 1}
                                                </span>
                                            )}
                                        </div>
                                        <div>
                                            <p
                                                className={`text-sm font-medium mb-1 line-clamp-2 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white"}`}
                                            >
                                                {lesson.title}
                                            </p>
                                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                                <span>🎥 {lesson.duration || "10:00"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}

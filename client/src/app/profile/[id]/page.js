"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/Navbar";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function PublicProfilePage() {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const router = useRouter();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Nếu tự xem profile của chính mình -> Chuyển về trang /profile
        if (currentUser && currentUser._id === id) {
            router.replace("/profile");
            return;
        }

        const fetchProfile = async () => {
            try {
                // Reset lỗi trước khi gọi
                setProfile(null);
                setLoading(true);

                const res = await api.get(`/users/${id}/public-profile`);
                setProfile(res.data);
            } catch (error) {
                // 👇 XỬ LÝ LỖI Ở ĐÂY
                // Nếu là lỗi 404 (Không tìm thấy) hoặc 500, ta không cần làm gì cả
                // vì profile vẫn là null, giao diện bên dưới sẽ tự hiện "Người dùng không tồn tại"
                console.log("Không tải được profile (có thể do user đã bị xóa).");
            } finally {
                setLoading(false); // Luôn tắt loading dù thành công hay thất bại
            }
        };

        if (id) fetchProfile();
    }, [id, currentUser, router]);

    if (loading)
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
                Đang tải...
            </div>
        );

    if (!profile)
        return (
            <div className="min-h-screen bg-slate-950 font-sans">
                {/* 1. Navbar nằm riêng ở trên cùng, giữ nguyên vị trí chuẩn */}
                <Navbar />

                {/* 2. Phần nội dung thông báo nằm bên dưới và căn giữa */}
                <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-slate-400 animate-fade-in">
                    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-4 border-4 border-slate-700 shadow-xl">
                        <span className="text-4xl">👻</span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                        Không tìm thấy người dùng
                    </h2>
                    <p className="text-sm text-slate-500">
                        Tài khoản này có thể đã bị xóa hoặc không tồn tại.
                    </p>
                    <button
                        onClick={() => router.push("/")}
                        className="mt-8 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-indigo-500/20"
                    >
                        Về trang chủ
                    </button>
                </div>
            </div>
        );

    const reputationPercent = Math.min((profile.reputation / 200) * 100, 100);
    const joinDate = new Date(profile.createdAt).toLocaleDateString("vi-VN", {
        month: "long",
        year: "numeric",
    });

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 font-sans">
            <div className="max-w-5xl mx-auto px-4 py-12">
                {/* --- HEADER PROFILE (Read-Only) --- */}
                <div className="relative mb-8 bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-center md:items-end gap-8 animate-fade-in-up">
                    {/* Background Art */}
                    <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-slate-800 to-slate-900 opacity-80"></div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-700 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
                    </div>

                    {/* Avatar */}
                    <div className="relative z-10 -mt-16 md:mt-0 flex-shrink-0">
                        <div
                            className={`w-36 h-36 rounded-full border-4 shadow-2xl overflow-hidden bg-slate-800 ${profile.isVip ? "border-yellow-500 shadow-yellow-500/40" : "border-slate-950"}`}
                        >
                            <img
                                src={
                                    profile.avatar || "https://placehold.co/150x150/png?text=Avatar"
                                }
                                alt={profile.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>

                    {/* Thông tin chính */}
                    <div className="flex-1 text-center md:text-left z-10 w-full pb-2">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                            <div>
                                <h1 className="text-4xl font-extrabold text-white flex items-center justify-center md:justify-start gap-3 mb-2 text-shadow-sm">
                                    {profile.name}

                                    {/* 👇 1. TÍCH XANH (VERIFIED) - ĐÃ THÊM */}
                                    {profile.isVerified && (
                                        <span title="Đã xác minh" className="text-blue-400">
                                            <svg
                                                className="w-6 h-6 fill-current"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                            </svg>
                                        </span>
                                    )}

                                    {/* 2. VIP MEMBER */}
                                    {profile.isVip && (
                                        <span
                                            title="VIP Member"
                                            className="text-yellow-400 drop-shadow-md"
                                        >
                                            <svg
                                                className="w-6 h-6"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                                            </svg>
                                        </span>
                                    )}
                                </h1>

                                {/* Danh hiệu & Nghề nghiệp */}
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                    {/* Badge Danh hiệu */}
                                    <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-600/50 px-3 py-1.5 rounded-lg">
                                        <span className="text-lg">🏅</span>
                                        <span className="text-sm font-bold bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
                                            {profile.currentTitle || "Thành viên mới"}
                                        </span>
                                    </div>

                                    {/* Badge Nghề nghiệp */}
                                    {profile.jobTitle && (
                                        <div className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700 text-slate-400 text-sm font-medium">
                                            💼 {profile.jobTitle}
                                        </div>
                                    )}
                                </div>

                                <p className="text-xs text-slate-500 mt-3">
                                    Tham gia từ {joinDate}
                                </p>
                            </div>

                            {/* Bio Box */}
                            {profile.bio && (
                                <div className="mt-4 md:mt-0 max-w-sm text-sm text-slate-300 bg-black/20 p-4 rounded-xl border border-white/10 italic backdrop-blur-sm relative">
                                    <span className="absolute -top-2 -left-2 text-3xl text-indigo-500 opacity-50">
                                        ❝
                                    </span>
                                    {profile.bio}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- STATS SECTION --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Stats Card */}
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg relative overflow-hidden flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <span className="text-xl">✨</span> Điểm Uy Tín
                            </h3>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-bold border ${profile.reputation >= 80 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}
                            >
                                {profile.reputation >= 80 ? "Rất tốt" : "Trung bình"}
                            </span>
                        </div>
                        <div className="flex items-end gap-2 mb-3">
                            <span
                                className={`text-5xl font-extrabold ${profile.reputation >= 80 ? "text-emerald-400" : "text-yellow-400"}`}
                            >
                                {profile.reputation}
                            </span>
                            <span className="text-sm text-slate-500 mb-2 font-bold">điểm</span>
                        </div>
                        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden mb-3 border border-slate-800/50">
                            <div
                                className={`h-full transition-all duration-1000 ${profile.reputation >= 80 ? "bg-emerald-500" : "bg-gradient-to-r from-yellow-500 to-orange-500"}`}
                                style={{ width: `${reputationPercent}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Badge Collection */}
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg relative overflow-hidden flex flex-col justify-center">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            🏆 Bộ sưu tập danh hiệu
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {profile.titles && profile.titles.length > 0 ? (
                                profile.titles.map((title, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold rounded-full"
                                    >
                                        {title}
                                    </span>
                                ))
                            ) : (
                                <span className="text-slate-500 text-sm italic">
                                    Chưa có danh hiệu nào
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

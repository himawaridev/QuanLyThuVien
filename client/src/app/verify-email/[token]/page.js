"use client";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import Link from "next/link";
import toast from "react-hot-toast";

export default function VerifyEmailPage({ params }) {
    // Unwrapping params (bắt buộc với Next.js mới nhất)
    const { token } = use(params);
    const router = useRouter();

    // 3 Trạng thái: 'verifying' (đang chạy), 'success' (thành công), 'error' (thất bại)
    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("Đang xác thực thông tin...");

    useEffect(() => {
        const verifyAccount = async () => {
            if (!token) return;

            try {
                // Gọi API xác thực
                const { data } = await api.put(`/auth/verify-email/${token}`);

                setStatus("success");
                setMessage("Tài khoản của bạn đã được kích hoạt thành công!");
                toast.success("Xác thực thành công!");

                // Tự động chuyển về trang login sau 3 giây
                setTimeout(() => {
                    router.push("/login");
                }, 3000);
            } catch (error) {
                setStatus("error");
                const errorMsg =
                    error.response?.data?.message || "Link xác thực không hợp lệ hoặc đã hết hạn.";
                setMessage(errorMsg);
                toast.error(errorMsg);
            }
        };

        verifyAccount();
    }, [token, router]);

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-200">
            <div className="max-w-md w-full bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8 animate-fade-in-up text-center">
                {/* --- TRƯỜNG HỢP 1: ĐANG XỬ LÝ --- */}
                {status === "verifying" && (
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
                        <h2 className="text-2xl font-bold text-white mb-2">Đang xác thực...</h2>
                        <p className="text-slate-400">Vui lòng đợi trong giây lát.</p>
                    </div>
                )}

                {/* --- TRƯỜNG HỢP 2: THÀNH CÔNG --- */}
                {status === "success" && (
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                            <svg
                                className="w-8 h-8 text-green-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="3"
                                    d="M5 13l4 4L19 7"
                                ></path>
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">
                            Kích hoạt thành công! 🎉
                        </h2>
                        <p className="text-slate-400 mb-6">{message}</p>

                        <p className="text-sm text-slate-500 mb-4">
                            Sẽ tự động chuyển hướng sau 3 giây...
                        </p>

                        <Link
                            href="/login"
                            className="inline-block px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-500/20"
                        >
                            Đăng nhập ngay
                        </Link>
                    </div>
                )}

                {/* --- TRƯỜNG HỢP 3: THẤT BẠI --- */}
                {status === "error" && (
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                            <svg
                                className="w-8 h-8 text-red-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="3"
                                    d="M6 18L18 6M6 6l12 12"
                                ></path>
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Xác thực thất bại 😢</h2>
                        <p className="text-slate-400 mb-6">{message}</p>

                        <div className="flex flex-col gap-3 w-full">
                            <Link
                                href="/register"
                                className="w-full px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all border border-slate-700"
                            >
                                Đăng ký lại
                            </Link>
                            <Link
                                href="/"
                                className="text-indigo-400 hover:text-indigo-300 font-medium text-sm hover:underline"
                            >
                                Về trang chủ
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

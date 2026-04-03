"use client";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Link from "next/link";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const { data } = await api.post("/auth/forgot-password", { email });
            toast.success(data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi gửi yêu cầu");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-200">
            <div className="max-w-md w-full bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8 animate-fade-in-up">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-extrabold text-white mb-2">Quên mật khẩu? 🔒</h1>
                    <p className="text-slate-400 text-sm">
                        Nhập email của bạn và chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Email đăng ký
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                Đang gửi...
                            </>
                        ) : (
                            "Gửi link khôi phục"
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-slate-400">
                    <Link
                        href="/login"
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                    >
                        ← Quay lại đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
}

"use client";
import { useState, use } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage({ params }) {
    // Lấy token từ URL
    const { token } = use(params);

    const router = useRouter();
    const [passwords, setPasswords] = useState({ password: "", confirmPassword: "" });
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (password) => {
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        return regex.test(password);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (passwords.password !== passwords.confirmPassword) {
            return toast.error("Mật khẩu xác nhận không khớp!");
        }

        if (!validatePassword(passwords.password)) {
            return toast.error("Mật khẩu phải có: 8 ký tự, Hoa, Thường, Số, Ký tự đặc biệt.");
        }

        setIsLoading(true);
        try {
            // Gọi API đổi mật khẩu kèm token
            const { data } = await api.put(`/auth/reset-password/${token}`, {
                password: passwords.password,
            });
            toast.success(data.message);
            router.push("/login");
        } catch (error) {
            toast.error(error.response?.data?.message || "Token không hợp lệ hoặc đã hết hạn");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-200">
            <div className="max-w-md w-full bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8 animate-fade-in-up">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-extrabold text-white mb-2">Đặt lại mật khẩu 🔑</h1>
                    <p className="text-slate-400 text-sm">
                        Tạo mật khẩu mới cho tài khoản của bạn.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Mật khẩu mới
                        </label>
                        <input
                            type="password"
                            value={passwords.password}
                            onChange={(e) =>
                                setPasswords({ ...passwords, password: e.target.value })
                            }
                            placeholder="••••••••"
                            className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            required
                        />
                        <p className="text-[10px] text-slate-500 mt-1">
                            * Yêu cầu: 8 ký tự, Chữ hoa, Thường, Số, Ký tự đặc biệt.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">
                            Xác nhận mật khẩu
                        </label>
                        <input
                            type="password"
                            value={passwords.confirmPassword}
                            onChange={(e) =>
                                setPasswords({ ...passwords, confirmPassword: e.target.value })
                            }
                            placeholder="••••••••"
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
                                Đang xử lý...
                            </>
                        ) : (
                            "Đổi mật khẩu"
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-slate-400">
                    <Link
                        href="/login"
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                    >
                        ← Hủy bỏ
                    </Link>
                </p>
            </div>
        </div>
    );
}

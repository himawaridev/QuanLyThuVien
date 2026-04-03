"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Link from "next/link";
import Button from "@/components/ui/Button"; // Import UI Kit
import { Input } from "@/components/ui/Input"; // Import UI Kit

export default function LoginPage() {
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const res = await login(formData.email, formData.password);
        if (res.success) {
            toast.success("Đăng nhập thành công!");
        } else {
            toast.error(res.message);
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-200">
            <div className="max-w-md w-full bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8 animate-fade-in-up">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-white mb-2">
                        Chào mừng trở lại! 👋
                    </h1>
                    <p className="text-slate-400 text-sm">
                        Đăng nhập để tiếp tục quản lý tủ sách của bạn
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="name@example.com"
                        required
                    />

                    <div>
                        {/* Custom Label cho Password để có nút Quên mật khẩu */}
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs font-bold text-slate-400 uppercase">
                                Mật khẩu
                            </label>
                            <Link
                                href="/forgot-password"
                                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium hover:underline"
                            >
                                Quên mật khẩu?
                            </Link>
                        </div>
                        <Input
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        loading={isLoading}
                        className="w-full py-3 text-lg shadow-indigo-500/20"
                    >
                        Đăng nhập
                    </Button>
                </form>

                {/* Footer */}
                <p className="mt-8 text-center text-sm text-slate-400">
                    Chưa có tài khoản?{" "}
                    <Link
                        href="/register"
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                    >
                        Đăng ký ngay
                    </Link>
                </p>
            </div>
        </div>
    );
}

"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import Link from "next/link";
import Button from "@/components/ui/Button"; // Import Button từ UI Kit
import { Input } from "@/components/ui/Input"; // Import Input từ UI Kit

export default function RegisterPage() {
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [isLoading, setIsLoading] = useState(false);

    // --- HÀM KIỂM TRA MẬT KHẨU (Giữ nguyên logic gốc) ---
    const validatePassword = (password) => {
        // Regex:
        // (?=.*[a-z]): Ít nhất 1 chữ thường
        // (?=.*[A-Z]): Ít nhất 1 chữ hoa
        // (?=.*\d): Ít nhất 1 số
        // (?=.*[\W_]): Ít nhất 1 ký tự đặc biệt (!@#$%^&*...)
        // .{8,}: Độ dài tối thiểu 8 ký tự
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        return regex.test(password);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Kiểm tra khớp mật khẩu
        if (formData.password !== formData.confirmPassword) {
            return toast.error("Mật khẩu xác nhận không khớp!");
        }

        // 2. Kiểm tra độ mạnh mật khẩu
        if (!validatePassword(formData.password)) {
            return toast.error(
                "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
            );
        }

        setIsLoading(true);
        const res = await register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
        });

        if (res.success) {
            toast.success("Đăng ký thành công! Đang đăng nhập...");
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
                        Tạo tài khoản mới 🚀
                    </h1>
                    <p className="text-slate-400 text-sm">
                        Tham gia cộng đồng yêu sách và quản lý thư viện cá nhân
                    </p>
                </div>

                {/* Form - Sử dụng UI Kit Input & Button */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Họ tên */}
                    <Input
                        label="Họ và tên"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Nguyễn Văn A"
                        required
                    />

                    {/* Email */}
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="name@example.com"
                        required
                    />

                    {/* Password */}
                    <div>
                        <Input
                            label="Mật khẩu"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Ít nhất 8 ký tự, hoa, thường, số..."
                            required
                        />
                        {/* Gợi ý mật khẩu */}
                        <p className="text-[10px] text-slate-500 mt-1">
                            * Mật khẩu cần: Chữ hoa, chữ thường, số, ký tự đặc biệt (@$!%*?&) và dài
                            hơn 8 ký tự.
                        </p>
                    </div>

                    {/* Confirm Password */}
                    <Input
                        label="Xác nhận mật khẩu"
                        name="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Nhập lại mật khẩu"
                        required
                    />

                    {/* Button Submit */}
                    <Button
                        type="submit"
                        loading={isLoading}
                        className="w-full py-3.5 text-lg shadow-indigo-500/20 mt-4"
                    >
                        Đăng ký ngay
                    </Button>
                </form>

                {/* Footer */}
                <p className="mt-8 text-center text-sm text-slate-400">
                    Đã có tài khoản?{" "}
                    <Link
                        href="/login"
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                    >
                        Đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
}

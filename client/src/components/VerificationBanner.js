"use client";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function VerificationBanner() {
    const { user } = useAuth();

    // Nếu chưa đăng nhập hoặc đã xác thực rồi thì không hiện gì cả
    if (!user || user.isVerified) return null;

    return (
        <div className="bg-yellow-600 text-white px-4 py-3 text-center text-sm shadow-md relative z-50">
            <div className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                </svg>
                <span>
                    <strong>Lưu ý:</strong> Tài khoản của bạn chưa được xác thực email. Bạn sẽ không
                    thể mượn sách.
                </span>
                {/* Sau này bạn có thể thêm nút "Gửi lại email" ở đây */}
                <button className="underline hover:text-yellow-200 ml-2 font-bold">
                    Kiểm tra hộp thư
                </button>
            </div>
        </div>
    );
}

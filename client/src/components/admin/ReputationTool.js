"use client";
import { useState } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";

export default function ReputationTool() {
    const [email, setEmail] = useState("");
    const [point, setPoint] = useState(100);
    const [loading, setLoading] = useState(false);

    const handleSetReputation = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/users/set-reputation", { email, point });
            toast.success(`Đã cập nhật uy tín của ${email} thành ${point}`);
            setEmail("");
            setPoint(100);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi cập nhật");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-900 rounded-2xl p-8 border border-red-900/30 shadow-lg max-w-2xl mx-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-500/10 rounded-lg text-red-500">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                        ></path>
                    </svg>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Quản lý Uy tín (Reputation)</h2>
                    <p className="text-xs text-red-400">Công cụ quản trị viên (Admin Only)</p>
                </div>
            </div>

            <p className="text-sm text-slate-400 mb-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
                ⚠️ <strong>Lưu ý:</strong> Điểm uy tín mặc định là <strong>100</strong>.
                <br /> - Nếu điểm <strong>&lt; 30</strong>: Thành viên bị chặn mượn sách.
                <br /> - Nếu điểm <strong>&ge; 80</strong>: Thành viên uy tín (màu xanh).
            </p>

            <form onSubmit={handleSetReputation} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                        Email người dùng
                    </label>
                    <input
                        type="email"
                        placeholder="user@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl focus:border-red-500 outline-none text-white transition"
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                        Điểm mới (0-100)
                    </label>
                    <div className="flex gap-4">
                        <input
                            type="number"
                            placeholder="100"
                            value={point}
                            onChange={(e) => setPoint(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl focus:border-red-500 outline-none text-white transition"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg transition whitespace-nowrap disabled:opacity-50"
                        >
                            {loading ? "Đang xử lý..." : "Cập nhật"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

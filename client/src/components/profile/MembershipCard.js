"use client";
import Link from "next/link";

export default function MembershipCard({ user, dateStr, durationStr, onCancelVip }) {
    return (
        <div
            className={`relative rounded-2xl p-6 shadow-2xl overflow-hidden min-h-[220px] flex flex-col justify-between group transition-all duration-500 ${user.isVip ? "bg-gradient-to-br from-yellow-600 via-yellow-500 to-amber-600 text-black border border-yellow-400/50" : "bg-gradient-to-br from-slate-800 to-slate-900 text-slate-300 border border-slate-700"}`}
        >
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p
                        className={`text-xs font-bold uppercase tracking-[0.2em] ${user.isVip ? "text-yellow-900" : "text-slate-500"}`}
                    >
                        Thẻ Thành Viên
                    </p>
                    <h3
                        className={`text-2xl font-extrabold mt-1 ${user.isVip ? "text-black" : "text-white"}`}
                    >
                        {user.isVip ? user.currentPlan : "Thành viên thường"}
                    </h3>
                </div>
                <div className="w-12 h-9 rounded-md bg-gradient-to-br from-white/40 to-white/10 border border-white/20 shadow-inner flex items-center justify-center backdrop-blur-md">
                    <div className="w-8 h-5 border border-white/30 rounded-sm"></div>
                </div>
            </div>

            <div className="relative z-10 mt-auto">
                <div className="flex justify-between items-end">
                    <div>
                        <p
                            className={`text-[10px] uppercase font-bold mb-1 ${user.isVip ? "text-yellow-900/70" : "text-slate-500"}`}
                        >
                            Thông tin đăng ký
                        </p>
                        {user.isVip ? (
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-bold opacity-70">Ngày ĐK:</span>
                                    <span className="font-mono font-bold text-base text-black">
                                        {dateStr}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold opacity-70">Thời hạn:</span>
                                    <span className="font-mono font-bold text-base text-black bg-white/20 px-2 rounded">
                                        {durationStr}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <p className="font-mono text-lg font-bold text-white">Chưa đăng ký</p>
                        )}
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                        <Link
                            href="/member"
                            className={`px-4 py-2 font-bold text-xs rounded-lg transition border backdrop-blur-sm shadow-lg ${user.isVip ? "bg-black/20 text-black border-black/10 hover:bg-black/30" : "bg-indigo-600 text-white border-transparent hover:bg-indigo-500"}`}
                        >
                            {user.isVip ? "Gia hạn ngay" : "Nâng cấp VIP"}
                        </Link>
                        {user.isVip && (
                            <button
                                onClick={onCancelVip}
                                className="text-[10px] font-bold text-red-800 hover:text-red-900 hover:underline transition bg-red-500/10 px-2 py-1 rounded border border-red-500/20"
                            >
                                Hủy gói
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

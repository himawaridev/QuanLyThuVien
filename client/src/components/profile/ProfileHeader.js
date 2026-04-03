"use client";
import Link from "next/link";

export default function ProfileHeader({
    user,
    previewAvatar,
    onAvatarClick,
    isDropdownOpen,
    setIsDropdownOpen,
    onTitleSelect,
}) {
    return (
        <div className="relative z-30 mb-8 bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-center md:items-end gap-8 animate-fade-in-up">
            <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 opacity-80"></div>
            </div>

            <div className="relative z-10 -mt-16 md:mt-0 flex-shrink-0">
                <div
                    className={`w-36 h-36 rounded-full border-4 shadow-2xl overflow-hidden bg-slate-800 ${user.isVip ? "border-yellow-500 shadow-yellow-500/40" : "border-slate-950"}`}
                >
                    <img src={previewAvatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <button
                    onClick={onAvatarClick}
                    className="absolute bottom-2 right-2 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg border-2 border-slate-900 transition hover:scale-110 group"
                >
                    <svg
                        className="w-5 h-5 group-hover:animate-bounce"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                        ></path>
                    </svg>
                </button>
            </div>

            <div className="flex-1 text-center md:text-left z-10 w-full pb-2">
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold text-white flex items-center justify-center md:justify-start gap-3 mb-3">
                            {user.name}
                            {user.isVerified && (
                                <span title="Verified" className="text-blue-400">
                                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                    </svg>
                                </span>
                            )}
                            {user.isVip && (
                                <span title="VIP" className="text-yellow-400">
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

                        <div className="relative inline-block text-left z-50">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="group relative flex items-center gap-3 px-4 py-2 bg-slate-800/80 hover:bg-slate-800 backdrop-blur-md border border-slate-600/50 rounded-xl transition-all shadow-lg"
                            >
                                <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-md text-slate-900 text-xs font-bold">
                                    🏅
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-0.5">
                                        Danh hiệu
                                    </p>
                                    <p className="text-sm font-bold bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent group-hover:text-white transition-colors">
                                        {user.currentTitle || "Thành viên mới"}
                                    </p>
                                </div>
                                <svg
                                    className={`w-4 h-4 text-slate-500 transition-transform ml-2 ${isDropdownOpen ? "rotate-180" : ""}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M19 9l-7 7-7-7"
                                    ></path>
                                </svg>
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute left-0 top-full mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-scale-up">
                                    <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                                        <span className="text-xs text-slate-400 font-bold uppercase">
                                            Kho danh hiệu
                                        </span>
                                        <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                                            {user.titles?.length || 0}
                                        </span>
                                    </div>
                                    <div className="max-h-56 overflow-y-auto custom-scrollbar p-1">
                                        {user.titles?.length > 0 ? (
                                            user.titles.map((title, idx) => (
                                                <div
                                                    key={idx}
                                                    onClick={() => onTitleSelect(title)}
                                                    className={`px-3 py-2.5 rounded-lg cursor-pointer flex items-center justify-between text-sm mb-1 transition-all ${user.currentTitle === title ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}
                                                >
                                                    <span className="font-medium">{title}</span>
                                                    {user.currentTitle === title && (
                                                        <span className="font-bold">✓</span>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-center text-slate-500 text-sm italic">
                                                Chưa có danh hiệu nào
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {user.bio && (
                        <div className="mt-4 md:mt-0 max-w-sm text-sm text-slate-300 bg-black/20 p-4 rounded-xl border border-white/10 italic backdrop-blur-sm relative">
                            <span className="absolute -top-2 -left-2 text-3xl text-indigo-500 opacity-50">
                                ❝
                            </span>
                            {user.bio}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

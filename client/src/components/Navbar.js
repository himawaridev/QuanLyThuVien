"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
    const { user, logout } = useAuth();
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const router = useRouter();
    const pathname = usePathname();

    // Tự động ẩn Navbar ở trang học
    // if (pathname?.includes("/learn")) return null;

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        setShowDropdown(false);
        router.push("/login");
    };

    return (
        <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* LOGO */}
                    <Link
                        href="/"
                        className="text-2xl font-extrabold tracking-tighter bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition flex items-center gap-2"
                    >
                        <svg
                            className="w-8 h-8 text-teal-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                            ></path>
                        </svg>
                        CBook
                    </Link>

                    {/* MENU DESKTOP */}
                    <div className="hidden md:flex items-center space-x-1">
                        <NavLink href="/" activePath={pathname}>
                            Trang chủ
                        </NavLink>
                        <NavLink href="/books" activePath={pathname}>
                            Kho Sách
                        </NavLink>
                        <NavLink href="/blog" activePath={pathname}>
                            Cộng đồng
                        </NavLink>
                        <NavLink href="/courses" activePath={pathname}>
                            Khóa Học{" "}
                            <span className="text-[9px] bg-red-500 text-white px-1 rounded ml-1 align-top">
                                Hot
                            </span>
                        </NavLink>
                        <Link
                            href="/member"
                            className={`ml-2 relative group flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${pathname === "/member" ? "bg-yellow-500/10 border-yellow-500/50" : "border-transparent hover:border-yellow-500/30 hover:bg-yellow-500/10"}`}
                        >
                            <span className="font-extrabold text-sm text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 group-hover:to-yellow-300">
                                Hội viên VIP
                            </span>
                            {user && !user.isVip && (
                                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                                </span>
                            )}
                        </Link>
                    </div>

                    {/* RIGHT SECTION (USER) */}
                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/my-transactions"
                                    className="hidden md:flex flex-col items-end mr-2 cursor-pointer group hover:bg-slate-800/50 px-3 py-1 rounded-lg transition"
                                    title="Số dư ví"
                                >
                                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider group-hover:text-slate-300">
                                        Số dư ví
                                    </span>
                                    <span className="text-sm font-medium text-teal-400 font-mono group-hover:text-teal-300">
                                        {user.balance?.toLocaleString()}đ
                                    </span>
                                </Link>

                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setShowDropdown(!showDropdown)}
                                        className="flex items-center gap-2 focus:outline-none group"
                                    >
                                        <img
                                            src={user.avatar || "https://placehold.co/100?text=U"}
                                            alt="Avatar"
                                            className={`w-9 h-9 rounded-full object-cover border-2 transition ${user.isVip ? "border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" : "border-slate-700 group-hover:border-teal-500"}`}
                                        />
                                    </button>

                                    {showDropdown && (
                                        <div className="absolute right-0 mt-2 w-72 bg-slate-900 rounded-xl shadow-2xl border border-slate-700 overflow-hidden animate-fade-in-up origin-top-right z-50">
                                            <Link
                                                href="/profile"
                                                onClick={() => setShowDropdown(false)}
                                                className="block p-4 border-b border-slate-800 bg-slate-800/30 hover:bg-slate-800 transition-colors group relative"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`w-10 h-10 rounded-full overflow-hidden border-2 ${user.isVip ? "border-yellow-500" : "border-slate-600"} group-hover:border-teal-500 transition-colors`}
                                                    >
                                                        <img
                                                            src={
                                                                user.avatar ||
                                                                "https://placehold.co/100?text=U"
                                                            }
                                                            alt=""
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-white font-bold truncate flex items-center gap-1 text-sm">
                                                            {user.name}{" "}
                                                            {user.isVip && (
                                                                <span title="VIP">👑</span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-slate-400 truncate">
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </Link>
                                            <div className="p-1 space-y-0.5">
                                                <DropdownLink
                                                    href="/repos"
                                                    onClick={() => setShowDropdown(false)}
                                                >
                                                    Kho tài liệu
                                                </DropdownLink>
                                                <DropdownLink
                                                    href="/my-transactions"
                                                    onClick={() => setShowDropdown(false)}
                                                >
                                                    Lịch sử giao dịch
                                                </DropdownLink>
                                                <DropdownLink
                                                    href="/my-loans"
                                                    onClick={() => setShowDropdown(false)}
                                                >
                                                    Tủ sách của tôi
                                                </DropdownLink>
                                                {user.role === "admin" && (
                                                    <DropdownLink
                                                        href="/admin/dashboard"
                                                        onClick={() => setShowDropdown(false)}
                                                    >
                                                        Trang quản trị
                                                    </DropdownLink>
                                                )}
                                            </div>
                                            <div className="p-1 border-t border-slate-800 mt-1">
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full text-left px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition flex items-center gap-3"
                                                >
                                                    Đăng xuất
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/login"
                                    className="text-slate-300 hover:text-white text-sm font-medium transition"
                                >
                                    Đăng nhập
                                </Link>
                                <Link
                                    href="/register"
                                    className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition shadow-lg shadow-teal-500/20"
                                >
                                    Đăng ký
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

function NavLink({ href, children, disabled, activePath }) {
    if (disabled)
        return (
            <span className="px-4 py-2 rounded-full text-sm font-medium text-slate-600 cursor-not-allowed flex items-center">
                {children}
            </span>
        );
    const isActive = activePath === href;
    return (
        <Link
            href={href}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isActive ? "text-white bg-slate-800 font-bold" : "text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
        >
            {children}
        </Link>
    );
}

function DropdownLink({ href, children, onClick }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors mx-1"
        >
            {children}
        </Link>
    );
}

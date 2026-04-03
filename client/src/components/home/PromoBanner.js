"use client";
import Link from "next/link";

export default function PromoBanner() {
    return (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-900 to-violet-900 p-12 text-center border border-indigo-500/30 shadow-2xl mt-20">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                    Bạn muốn tìm tài liệu học tập?
                </h2>
                <p className="text-indigo-200 mb-8 max-w-2xl mx-auto text-lg">
                    Truy cập ngay kho sách khổng lồ của chúng tôi với hàng ngàn đầu sách được cập
                    nhật liên tục.
                </p>
                <Link
                    href="/books"
                    className="px-8 py-3 bg-white text-indigo-900 font-bold rounded-xl hover:bg-indigo-50 transition shadow-lg inline-flex items-center gap-2 transform hover:scale-105"
                >
                    <span>📖</span> Vào Kho Sách Ngay
                </Link>
            </div>
        </div>
    );
}

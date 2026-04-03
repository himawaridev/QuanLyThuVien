"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const SLIDES = [
    {
        id: 1,
        image: "https://4kwallpapers.com/images/walls/thumbs_3t/10516.jpg",
        title: "Thư Viện Sách Công Nghệ",
        subtitle: "Hàng ngàn đầu sách IT, kỹ năng mềm đang chờ bạn khám phá.",
        cta: "Vào Kho Sách",
        link: "/books",
        color: "from-indigo-600 to-violet-600",
    },
    {
        id: 2,
        image: "https://4kwallpapers.com/images/walls/thumbs_3t/13668.png",
        title: "Chia Sẻ Mã Nguồn & Dự Án",
        subtitle: "Khám phá các repository mã nguồn mở chất lượng cao từ cộng đồng.",
        cta: "Xem Repo Code",
        link: "#repos",
        color: "from-blue-600 to-cyan-600",
    },
];

export default function HeroSlider() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setCurrent((prev) => (prev + 1) % SLIDES.length), 5000);
        return () => clearInterval(timer);
    }, []);

    // Hàm xử lý ảnh local/online
    const getImageUrl = (src) => (src.startsWith("http") ? src : `http://localhost:4000${src}`);

    return (
        <div className="relative w-full h-[400px] md:h-[600px] overflow-hidden group mb-10 md:mb-16 bg-slate-900">
            {SLIDES.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === current ? "opacity-100 z-10" : "opacity-0 z-0"}`}
                >
                    <div className="absolute inset-0">
                        <img
                            src={getImageUrl(slide.image)}
                            alt={slide.title}
                            className="w-full h-full object-cover opacity-60"
                            onError={(e) =>
                                (e.target.src = "https://placehold.co/1200x600?text=Error")
                            }
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent"></div>
                    </div>
                    <div className="absolute inset-0 flex items-center">
                        <div className="max-w-7xl mx-auto px-4 w-full">
                            <div className="max-w-2xl pl-0 md:pl-8 animate-fade-in-up text-center md:text-left">
                                <h2 className="text-3xl md:text-6xl font-extrabold text-white mb-4 md:mb-6 leading-tight drop-shadow-xl">
                                    {slide.title}
                                </h2>
                                <p className="text-base md:text-xl text-slate-200 mb-6 md:mb-8 leading-relaxed drop-shadow-md px-2 md:px-0">
                                    {slide.subtitle}
                                </p>
                                <Link
                                    href={slide.link}
                                    className={`inline-flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 text-sm md:text-base rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 hover:scale-105 bg-gradient-to-r ${slide.color}`}
                                >
                                    {slide.cta}
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                                        ></path>
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                {SLIDES.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${current === idx ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"}`}
                    />
                ))}
            </div>
        </div>
    );
}

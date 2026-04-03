"use client";
import { useRouter } from "next/navigation";

export default function BackButton({ onClick, className = "" }) {
    const router = useRouter();
    const handleClick = (e) => {
        if (onClick) onClick(e);
        else router.back();
    };

    return (
        <button
            onClick={handleClick}
            className={`w-10 h-10 rounded-full flex items-center justify-center border border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white hover:border-slate-600 transition-all shadow-lg group ${className}`}
            title="Quay lại"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
            </svg>
        </button>
    );
}

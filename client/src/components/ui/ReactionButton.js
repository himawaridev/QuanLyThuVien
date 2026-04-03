"use client";

export default function ReactionButton({
    isLiked,
    count,
    onClick,
    isLoading = false,
    size = "md", // sm, md
    showCount = true,
}) {
    return (
        <button
            onClick={onClick}
            disabled={isLoading}
            className={`
                group flex items-center gap-2 rounded-xl transition-all font-bold select-none
                ${size === "sm" ? "text-xs px-2 py-1" : "text-sm px-4 py-2"}
                ${
                    isLiked
                        ? "text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20"
                        : "text-slate-400 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:text-white"
                }
            `}
        >
            <span
                className={`transform transition-transform duration-200 ${isLiked ? "scale-110" : "group-hover:scale-110"}`}
            >
                {isLiked ? "❤️" : "🤍"}
            </span>
            <span>{isLiked ? "Đã thích" : "Thích"}</span>

            {showCount && count > 0 && (
                <>
                    <span className="w-px h-3 bg-current opacity-20 mx-0.5"></span>
                    <span>{count}</span>
                </>
            )}
        </button>
    );
}

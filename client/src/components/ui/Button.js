"use client";

export default function Button({
    children,
    onClick,
    disabled,
    loading,
    variant = "primary", // primary, secondary, danger, warning, ghost
    className = "",
    type = "button",
    ...props
}) {
    const baseStyle =
        "px-4 py-2 rounded-xl font-bold transition-all transform active:scale-95 flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20",
        secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700",
        danger: "bg-red-600 hover:bg-red-500 text-white shadow-red-500/20",
        warning:
            "bg-gradient-to-r from-yellow-500 to-orange-500 text-black hover:from-yellow-400 hover:to-orange-400 shadow-orange-500/20",
        ghost: "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white shadow-none",
        text: "bg-transparent text-slate-400 hover:text-white shadow-none p-0",
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseStyle} ${variants[variant]} ${className}`}
            {...props}
        >
            {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            )}
            {children}
        </button>
    );
}

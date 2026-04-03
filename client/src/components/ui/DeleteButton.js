"use client";

export default function DeleteButton({ onClick, loading = false, className = "", title = "Xóa" }) {
    return (
        <button
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onClick && !loading) onClick(e);
            }}
            disabled={loading}
            className={`p-2 h-9 w-9 rounded-lg flex items-center justify-center bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all shadow-sm group disabled:opacity-70 disabled:cursor-not-allowed ${className}`}
            title={title}
        >
            {loading ? (
                <span className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full"></span>
            ) : (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5 group-hover:scale-110 transition-transform group-hover:rotate-12"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                </svg>
            )}
        </button>
    );
}

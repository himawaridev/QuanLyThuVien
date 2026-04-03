"use client";
import Link from "next/link";

const PLACEHOLDER_IMAGE = "https://placehold.co/400x600/1e293b/cbd5e1?text=No+Cover";

export default function BookCard({ book }) {
    const isAvailable = book.availableCount > 0 || book.available > 0;

    return (
        <Link
            href={`/books/${book._id}`}
            className="group relative bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-500 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col h-full"
        >
            {/* Ảnh bìa */}
            <div className="aspect-[2/3] overflow-hidden relative bg-slate-800">
                <img
                    src={book.image || PLACEHOLDER_IMAGE}
                    alt={book.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = PLACEHOLDER_IMAGE;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Badge trạng thái */}
                <div className="absolute top-2 right-2">
                    <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${isAvailable ? "bg-emerald-500/90 text-white" : "bg-rose-500/90 text-white"}`}
                    >
                        {isAvailable ? "Sẵn sàng" : "Hết hàng"}
                    </span>
                </div>
            </div>

            {/* Thông tin */}
            <div className="p-3 flex flex-col flex-1">
                <h3
                    className="font-bold text-sm text-slate-200 mb-1 line-clamp-2 group-hover:text-indigo-400 transition-colors"
                    title={book.title}
                >
                    {book.title}
                </h3>
                <p className="text-xs text-slate-500 mb-2 line-clamp-1">{book.author}</p>

                <div className="mt-auto flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400">
                        {book.publishedYear}
                    </span>
                    <span className="text-[10px] text-indigo-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                        Chi tiết →
                    </span>
                </div>
            </div>
        </Link>
    );
}

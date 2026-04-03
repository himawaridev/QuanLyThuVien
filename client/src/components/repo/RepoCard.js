"use client";
import Link from "next/link";
import EditButton from "@/components/ui/EditButton";
import DeleteButton from "@/components/ui/DeleteButton";

export default function RepoCard({ repo, isOwner, onEdit, onDelete }) {
    return (
        <Link
            href={`/repos/${repo._id}`}
            className="group relative flex flex-col justify-between p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-blue-500/50 hover:bg-slate-900/80 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
        >
            {/* Action Buttons (Chỉ hiện khi là Owner) */}
            {isOwner && (
                <div
                    className="absolute top-4 right-4 flex gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                        e.preventDefault(); // Ngăn việc click vào nút lại nhảy vào link chi tiết
                        e.stopPropagation();
                    }}
                >
                    <EditButton
                        onClick={(e) => onEdit(e, repo)}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700"
                    />
                    <DeleteButton
                        onClick={(e) => onDelete(e, repo._id)}
                        className="bg-slate-800 hover:bg-red-500/20 border border-slate-700"
                    />
                </div>
            )}

            {/* Header: Icon Language + Info */}
            <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center text-blue-400 text-xl font-bold uppercase shadow-inner flex-shrink-0">
                    {repo.language?.charAt(0) || "?"}
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-white text-lg group-hover:text-blue-400 transition truncate pr-8">
                        {repo.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <img
                            src={
                                repo.owner?.avatar ||
                                `https://ui-avatars.com/api/?name=${repo.owner?.name}&background=random&size=20`
                            }
                            className="w-4 h-4 rounded-full object-cover"
                            alt={repo.owner?.name}
                        />
                        <p className="text-xs text-slate-500 group-hover:text-slate-400 truncate">
                            by {repo.owner?.name}
                        </p>
                    </div>
                </div>
            </div>

            {/* Description */}
            <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed h-10">
                {repo.description || "Chưa có mô tả cho dự án này."}
            </p>

            {/* Footer: Stats */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4 mt-auto">
                <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                    <span className="text-[10px] font-bold tracking-wider bg-slate-950 px-2 py-0.5 rounded text-slate-400 border border-slate-800 uppercase">
                        {repo.language || "Other"}
                    </span>
                    <span className="w-px h-3 bg-slate-700 mx-1"></span>
                    <span className="flex items-center gap-1">
                        <span className="text-yellow-500">★</span> {repo.stars || 0}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-blue-500 text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
                    Xem Code →
                </div>
            </div>
        </Link>
    );
}

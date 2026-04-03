export default function EmptyState({
    message = "Không có dữ liệu",
    icon = "📭",
    actionLabel,
    actionLink,
}) {
    return (
        <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800 flex flex-col items-center justify-center animate-fade-in">
            <div className="text-5xl mb-4 grayscale opacity-30 select-none">{icon}</div>
            <h3 className="text-lg font-bold text-slate-400 mb-2">{message}</h3>
            {actionLabel && actionLink && (
                <a
                    href={actionLink}
                    className="text-teal-400 hover:text-teal-300 font-bold hover:underline text-sm transition"
                >
                    {actionLabel}
                </a>
            )}
        </div>
    );
}

"use client";

export default function DashboardStats({ stats }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(amount || 0);
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat("vi-VN").format(num || 0);
    };

    // Định nghĩa bộ Icon SVG
    const icons = {
        money: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
            </svg>
        ),
        book: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                ></path>
            </svg>
        ),
        clock: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
            </svg>
        ),
        card: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                ></path>
            </svg>
        ),
    };

    const statCards = [
        {
            title: "Tổng Doanh Thu",
            value: formatCurrency(stats.revenue),
            rawValue: stats.revenue,
            icon: icons.money,
            bg: "bg-emerald-500/10",
            text: "text-emerald-400",
            border: "border-emerald-500/20",
        },
        {
            title: "Tổng Đầu Sách",
            value: formatNumber(stats.books),
            icon: icons.book,
            bg: "bg-blue-500/10",
            text: "text-blue-400",
            border: "border-blue-500/20",
        },
        {
            title: "Đang Mượn",
            value: formatNumber(stats.loans),
            icon: icons.clock,
            bg: "bg-amber-500/10",
            text: "text-amber-400",
            border: "border-amber-500/20",
        },
        {
            title: "Giao Dịch",
            value: formatNumber(stats.transactions),
            icon: icons.card,
            bg: "bg-purple-500/10",
            text: "text-purple-400",
            border: "border-purple-500/20",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
            {statCards.map((card, index) => (
                <div
                    key={index}
                    className={`relative p-6 rounded-2xl border ${card.border} ${card.bg} shadow-lg backdrop-blur-sm flex flex-col justify-between overflow-hidden group hover:-translate-y-1 transition-transform duration-300`}
                >
                    {/* Header Card */}
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                            {card.title}
                        </h3>
                        {/* Icon chính */}
                        <div className={`p-2 rounded-lg bg-slate-900/50 shadow-inner ${card.text}`}>
                            {card.icon}
                        </div>
                    </div>

                    {/* Value Area */}
                    <div
                        className="relative z-10"
                        title={card.rawValue ? formatNumber(card.rawValue) : ""}
                    >
                        <p
                            className={`font-mono font-bold ${card.text} truncate`}
                            style={{
                                fontSize: card.value.length > 15 ? "1.5rem" : "2rem",
                                lineHeight: 1.2,
                            }}
                        >
                            {card.value}
                        </p>
                    </div>

                    {/* Decorative Background Icon (Icon mờ nền) */}
                    <div
                        className={`absolute -bottom-6 -right-6 w-32 h-32 opacity-[0.05] select-none pointer-events-none transform rotate-12 ${card.text}`}
                    >
                        {/* Clone icon và phóng to */}
                        <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
                            {card.icon.props.children}
                        </svg>
                    </div>
                </div>
            ))}
        </div>
    );
}

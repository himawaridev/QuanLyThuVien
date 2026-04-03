"use client";
import Button from "@/components/ui/Button";

export default function PlanCard({ plan, user, onSelect }) {
    const isBestValue = plan.id === "1y";
    const isCurrentPlan = user?.currentPlan === plan.name;
    const isOtherVip = user?.isVip && !isCurrentPlan;

    // Xác định style nút
    let btnVariant = "secondary";
    let btnLabel = "Đăng ký ngay";
    if (isBestValue) btnVariant = "warning";
    if (isCurrentPlan) {
        btnVariant = "ghost";
        btnLabel = "Đang sử dụng";
    } else if (isOtherVip) {
        btnVariant = "secondary";
        btnLabel = "Đổi gói này";
    }

    return (
        <div
            className={`relative bg-slate-900 rounded-2xl p-6 border transition-all duration-300 flex flex-col group ${isBestValue ? "border-yellow-500/50 shadow-xl shadow-yellow-500/5" : "border-slate-800 hover:border-slate-600"} ${isOtherVip ? "opacity-60 grayscale-[0.8] hover:opacity-100 hover:grayscale-0" : "hover:-translate-y-2"}`}
        >
            {isBestValue && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-[10px] font-extrabold px-3 py-1 rounded-full shadow-lg border-2 border-slate-950 z-20">
                    🔥 SIÊU HỜI
                </div>
            )}
            <div className="mb-4 mt-2">
                <h3
                    className={`text-lg font-bold ${isBestValue ? "text-yellow-400" : "text-slate-300"}`}
                >
                    {plan.name}
                </h3>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">
                    {plan.feature}
                </p>
            </div>
            <div className="mb-6 pb-6 border-b border-slate-800">
                <span className="text-3xl font-bold text-white">
                    {plan.price.toLocaleString()}đ
                </span>
                <span className="text-slate-500 text-sm"> /gói</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-center gap-2 text-sm text-slate-400">
                    <svg
                        className="w-4 h-4 text-emerald-400 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                        ></path>
                    </svg>
                    Huy hiệu Tích Vàng
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-400">
                    <svg
                        className="w-4 h-4 text-emerald-400 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                        ></path>
                    </svg>
                    Ưu tiên mượn sách
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-400">
                    <svg
                        className="w-4 h-4 text-emerald-400 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                        ></path>
                    </svg>
                    Hạn dùng: <strong className="text-white">{plan.days} ngày</strong>
                </li>
                <li className="flex items-start gap-2 text-xs text-yellow-500 font-bold bg-yellow-500/10 p-2 rounded-lg mt-2 border border-yellow-500/20">
                    <svg
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                        ></path>
                    </svg>
                    <span>Tặng: {plan.gift}</span>
                </li>
            </ul>
            <Button
                variant={btnVariant}
                onClick={() => onSelect(plan)}
                disabled={isCurrentPlan}
                className={isCurrentPlan ? "opacity-50 cursor-default" : "w-full"}
            >
                {btnLabel}
            </Button>
        </div>
    );
}

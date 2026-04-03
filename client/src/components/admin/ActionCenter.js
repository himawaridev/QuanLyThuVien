"use client";

export default function ActionCenter({ transactions, loans, onChangeTab }) {
    // 1. Lọc các giao dịch đang chờ duyệt
    const pendingTrans = transactions.filter((t) => t.status === "pending");

    // 2. Lọc các sách quá hạn hoặc sắp hết hạn (Ví dụ logic đơn giản là status = overdue)
    // Lưu ý: Logic thực tế bạn có thể so sánh ngày hiện tại với dueDate
    const overdueLoans = loans.filter((l) => {
        const isOverdue = new Date(l.dueDate) < new Date() && l.status === "borrowed";
        return isOverdue || l.status === "overdue";
    });

    if (pendingTrans.length === 0 && overdueLoans.length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-pulse-slow">
            {/* Cảnh báo nạp tiền */}
            {pendingTrans.length > 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <h4 className="text-amber-400 font-bold text-lg mb-1">
                            ⚠️ {pendingTrans.length} Yêu cầu nạp tiền
                        </h4>
                        <p className="text-slate-400 text-sm">
                            Có thành viên đang chờ duyệt tiền vào ví.
                        </p>
                    </div>
                    <button
                        onClick={() => onChangeTab("transactions")}
                        className="bg-amber-500 text-black px-4 py-2 rounded-lg font-bold text-sm hover:bg-amber-400 transition"
                    >
                        Xử lý ngay
                    </button>
                </div>
            )}

            {/* Cảnh báo quá hạn */}
            {overdueLoans.length > 0 && (
                <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <h4 className="text-red-400 font-bold text-lg mb-1">
                            ⏰ {overdueLoans.length} Sách quá hạn
                        </h4>
                        <p className="text-slate-400 text-sm">
                            Cần nhắc nhở thành viên trả sách hoặc báo mất.
                        </p>
                    </div>
                    <button
                        onClick={() => onChangeTab("loans")}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-400 transition"
                    >
                        Xem danh sách
                    </button>
                </div>
            )}
        </div>
    );
}

"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

// CẤU HÌNH NGÂN HÀNG
const BANK_INFO = {
    BANK_ID: "MB",
    ACCOUNT_NO: "030122102003",
    ACCOUNT_NAME: "HOANG TRUNG DUNG",
    TEMPLATE: "compact2",
};

export default function MyTransactionsPage() {
    // 👇 1. LẤY HÀM refreshUser TỪ CONTEXT
    const { user, refreshUser } = useAuth();

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- STATE CHO MODAL NẠP TIỀN ---
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [depositAmount, setDepositAmount] = useState("");
    const [depositStep, setDepositStep] = useState(1);
    const [qrCodeUrl, setQrCodeUrl] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    // 👇 State loading cho nút cập nhật số dư
    const [isCheckingBalance, setIsCheckingBalance] = useState(false);

    // Fetch dữ liệu giao dịch
    const fetchTransactions = async () => {
        try {
            const res = await api.get("/transactions/my-transactions");
            setTransactions(res.data);
        } catch (error) {
            console.error("Lỗi tải giao dịch:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchTransactions();
    }, [user]);

    // --- HÀM XỬ LÝ NẠP TIỀN ---
    const handleCreateDeposit = async (e) => {
        e.preventDefault();
        const amount = parseInt(depositAmount);

        if (!amount || amount < 10000) {
            return toast.error("Vui lòng nạp tối thiểu 10.000đ");
        }

        setIsCreating(true);
        try {
            const res = await api.post("/transactions/deposit", { amount });
            const { transaction } = res.data;

            const qrUrl = `https://img.vietqr.io/image/${BANK_INFO.BANK_ID}-${BANK_INFO.ACCOUNT_NO}-${BANK_INFO.TEMPLATE}.png?amount=${amount}&addInfo=${transaction.code}&accountName=${encodeURIComponent(BANK_INFO.ACCOUNT_NAME)}`;

            setQrCodeUrl(qrUrl);
            setDepositStep(2);
            toast.success("Đã tạo yêu cầu nạp tiền!");

            fetchTransactions();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi tạo yêu cầu");
        } finally {
            setIsCreating(false);
        }
    };

    const handleCheckBalance = async () => {
        setIsCheckingBalance(true);
        const currentBalance = user?.balance || 0;
        let retryCount = 0;
        const maxRetries = 3; // Thử tối đa 3 lần

        toast.loading("Đang liên hệ ngân hàng...", { id: "check_bal" });

        // Hàm đợi (sleep)
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

        try {
            // Vòng lặp kiểm tra
            while (retryCount < maxRetries) {
                console.log(`🔄 Lần thử thứ ${retryCount + 1}...`);

                // Gọi làm mới user từ Context
                await refreshUser();

                // Lấy lại dữ liệu mới nhất trực tiếp từ API (để so sánh ngay lập tức)
                // (Lưu ý: user trong context có thể chưa update kịp trong vòng lặp này do closure)
                const res = await api.get(`/auth/me?t=${new Date().getTime()}`);
                const newBalance = res.data.balance;

                if (newBalance > currentBalance) {
                    toast.success(`Tiền đã về! Số dư mới: ${newBalance.toLocaleString()}đ`, {
                        id: "check_bal",
                    });
                    await fetchTransactions(); // Load lại lịch sử giao dịch
                    // Đóng modal tự động nếu muốn
                    // handleCloseModal();
                    return; // Kết thúc hàm
                }

                // Nếu tiền chưa tăng, đợi 2 giây rồi thử lại
                await wait(2000);
                retryCount++;
            }

            // Nếu hết 3 lần mà tiền vẫn chưa tăng
            toast.success("Đã cập nhật dữ liệu (Tiền đang được xử lý...)", { id: "check_bal" });
        } catch (error) {
            console.error(error);
            toast.error("Lỗi kết nối", { id: "check_bal" });
        } finally {
            setIsCheckingBalance(false);
        }
    };

    const handleCloseModal = () => {
        setShowDepositModal(false);
        setDepositStep(1);
        setDepositAmount("");
        setQrCodeUrl("");
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
            amount,
        );
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-3xl mx-auto px-4 py-10">
                {/* HERO SECTION */}
                <div className="relative bg-gradient-to-r from-teal-900/40 to-blue-900/40 rounded-3xl p-8 border border-slate-700/50 overflow-hidden mb-10 animate-fade-in-up">
                    <div className="absolute -right-10 -top-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl"></div>

                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div>
                            <p className="text-slate-400 font-medium mb-1 uppercase text-xs tracking-widest">
                                Số dư khả dụng
                            </p>
                            <h1 className="text-5xl font-extrabold text-white font-mono tracking-tight">
                                {user?.balance ? formatCurrency(user.balance) : "0 ₫"}
                            </h1>
                        </div>

                        <button
                            onClick={() => setShowDepositModal(true)}
                            className="bg-teal-500 hover:bg-teal-400 text-slate-900 px-6 py-3 rounded-xl font-bold transition shadow-lg shadow-teal-500/20 flex items-center gap-2 transform active:scale-95"
                        >
                            <span>💎</span> Nạp thêm
                        </button>
                    </div>
                </div>

                {/* DANH SÁCH GIAO DỊCH */}
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    ⏳ Lịch sử hoạt động
                </h2>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-24 bg-slate-900 rounded-2xl animate-pulse"
                            ></div>
                        ))}
                    </div>
                ) : transactions.length > 0 ? (
                    <div className="space-y-4">
                        {transactions.map((t) => {
                            const isDeposit = t.type === "deposit";
                            return (
                                <div
                                    key={t._id}
                                    className="group bg-slate-900/50 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/30 rounded-2xl p-5 transition-all duration-300 flex items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg ${isDeposit ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"}`}
                                        >
                                            {isDeposit ? "📥" : "💸"}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-200 group-hover:text-white transition">
                                                {isDeposit
                                                    ? "Nạp tiền vào ví"
                                                    : "Thanh toán phí phạt"}
                                            </h3>
                                            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                                <span className="font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                                                    {t.code}
                                                </span>
                                                <span>•</span>
                                                <span>{formatDate(t.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p
                                            className={`text-lg font-bold font-mono ${isDeposit ? "text-emerald-400" : "text-rose-400"}`}
                                        >
                                            {isDeposit ? "+" : "-"}
                                            {formatCurrency(t.amount)}
                                        </p>
                                        <div className="mt-1">
                                            {t.status === "success" && (
                                                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                                    Thành công
                                                </span>
                                            )}
                                            {t.status === "pending" && (
                                                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 animate-pulse">
                                                    Đang xử lý
                                                </span>
                                            )}
                                            {t.status === "failed" && (
                                                <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                                                    Thất bại
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                        <div className="text-5xl mb-4 grayscale opacity-30">🧾</div>
                        <h3 className="text-lg font-bold text-slate-300">Chưa có giao dịch nào</h3>
                    </div>
                )}
            </div>

            {/* --- MODAL NẠP TIỀN --- */}
            {showDepositModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
                    <div className="bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md border border-slate-700 overflow-hidden animate-fade-in-up">
                        <div className="bg-slate-800/50 p-4 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-bold text-white text-lg">💎 Nạp tiền vào ví</h3>
                            <button
                                onClick={handleCloseModal}
                                className="text-slate-400 hover:text-white transition text-2xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6">
                            {depositStep === 1 ? (
                                <form onSubmit={handleCreateDeposit}>
                                    <div className="mb-6">
                                        <label className="block text-sm font-bold text-slate-400 mb-2">
                                            Nhập số tiền muốn nạp (VNĐ)
                                        </label>
                                        <input
                                            type="number"
                                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-2xl font-mono text-teal-400 focus:ring-2 focus:ring-teal-500 outline-none text-center"
                                            placeholder="50,000"
                                            min="10000"
                                            step="1000"
                                            value={depositAmount}
                                            onChange={(e) => setDepositAmount(e.target.value)}
                                            autoFocus
                                        />
                                        <p className="text-center text-xs text-slate-500 mt-2">
                                            Tối thiểu 10.000đ
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 mb-6">
                                        {[20000, 50000, 100000].map((amt) => (
                                            <button
                                                key={amt}
                                                type="button"
                                                onClick={() => setDepositAmount(amt)}
                                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-sm font-medium transition"
                                            >
                                                {amt.toLocaleString()}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isCreating}
                                        className="w-full bg-teal-600 hover:bg-teal-500 text-white py-3 rounded-xl font-bold transition shadow-lg shadow-teal-500/20 disabled:opacity-50"
                                    >
                                        {isCreating ? "Đang tạo mã..." : "Tiếp tục →"}
                                    </button>
                                </form>
                            ) : (
                                <div className="text-center">
                                    <p className="text-sm text-slate-400 mb-4">
                                        Quét mã QR bằng ứng dụng ngân hàng
                                    </p>

                                    <div className="bg-white p-4 rounded-2xl inline-block mb-4 shadow-xl">
                                        <img
                                            src={qrCodeUrl}
                                            alt="VietQR"
                                            className="w-64 h-auto object-contain"
                                        />
                                    </div>

                                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-4 text-left">
                                        <div className="flex justify-between mb-2">
                                            <span className="text-slate-400 text-xs">
                                                Ngân hàng:
                                            </span>
                                            <span className="font-bold text-white text-sm">
                                                {BANK_INFO.BANK_ID}
                                            </span>
                                        </div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-slate-400 text-xs">
                                                Số tài khoản:
                                            </span>
                                            <span className="font-bold text-teal-400 font-mono text-sm tracking-wide">
                                                {BANK_INFO.ACCOUNT_NO}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400 text-xs">Chủ TK:</span>
                                            <span className="font-bold text-white text-sm">
                                                {BANK_INFO.ACCOUNT_NAME}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-xs text-amber-400 mb-6 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                                        ⚠️ Lưu ý: Vui lòng{" "}
                                        <strong>không sửa nội dung chuyển khoản</strong> để hệ thống
                                        tự động xử lý.
                                    </p>

                                    {/* 👇 NÚT CẬP NHẬT SỐ DƯ MỚI (Đã thêm) */}
                                    <button
                                        onClick={handleCheckBalance}
                                        disabled={isCheckingBalance}
                                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold transition shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                                    >
                                        {isCheckingBalance ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                Đang kiểm tra...
                                            </>
                                        ) : (
                                            "✅ Tôi đã chuyển khoản xong"
                                        )}
                                    </button>

                                    <button
                                        onClick={handleCloseModal}
                                        className="w-full text-slate-500 hover:text-slate-400 mt-3 text-sm font-medium"
                                    >
                                        Đóng lại
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

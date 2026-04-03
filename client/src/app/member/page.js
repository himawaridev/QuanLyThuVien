"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/ConfirmModal";
// Import Component đã tách
import PlanCard from "@/components/member/PlanCard";

const PLANS = [
    {
        id: "1m",
        name: "Gói 1 Tháng",
        price: 35000,
        days: 30,
        feature: "Trải nghiệm",
        gift: '+20 Uy tín, Danh hiệu "VIP Khởi Đầu"',
    },
    {
        id: "3m",
        name: "Gói 3 Tháng",
        price: 90000,
        days: 90,
        feature: "Tiết kiệm",
        gift: '+50 Uy tín, Danh hiệu "VIP Sành Điệu"',
    },
    {
        id: "6m",
        name: "Gói 6 Tháng",
        price: 160000,
        days: 180,
        feature: "Phổ biến",
        gift: '+100 Uy tín, Danh hiệu "VIP Cao Cấp"',
    },
    {
        id: "1y",
        name: "Gói 1 Năm",
        price: 300000,
        days: 365,
        feature: "Siêu hời",
        gift: '+250 Uy tín, Danh hiệu "Đại Gia"',
    },
];

export default function MemberPage() {
    const { user, refreshUser } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);

    const handleSelectPlan = (plan) => {
        if (!user) return router.push("/login");
        if (user.isVip) {
            toast.error(
                "Bạn đang có gói VIP. Vui lòng vào Hồ sơ -> Hủy gói cũ trước khi đổi gói mới!",
                { duration: 4000, icon: "🚫" },
            );
            return;
        }
        setSelectedPlan(plan);
        setShowModal(true);
    };

    const handleProcessUpgrade = async () => {
        if (!selectedPlan) return;
        setLoading(true);
        try {
            await api.post("/users/upgrade-vip", { plan: selectedPlan.id });
            toast.success(`Đăng ký thành công! 🎉`);
            if (refreshUser) await refreshUser();
            setShowModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi kết nối Server");
            setShowModal(false);
        } finally {
            setLoading(false);
        }
    };

    const getDisplayDuration = (dateString) => {
        if (dateString) {
            const date = new Date(dateString);
            if (!isNaN(date.getTime()) && date.getFullYear() > 1970)
                return `Hết hạn: ${date.toLocaleDateString("vi-VN")}`;
        }
        const planName = user?.currentPlan || "";
        if (planName.includes("1 Tháng")) return "Thời hạn: 30 Ngày";
        if (planName.includes("3 Tháng")) return "Thời hạn: 90 Ngày";
        if (planName.includes("6 Tháng")) return "Thời hạn: 180 Ngày";
        if (planName.includes("1 Năm")) return "Thời hạn: 365 Ngày";
        return "Đang hiệu lực";
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4 animate-fade-in-up">
                        Gói Hội Viên VIP
                    </h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        Mở khóa đặc quyền không giới hạn.
                    </p>
                    {user?.isVip && (
                        <div className="mt-6 inline-flex items-center gap-3 bg-slate-900 border border-yellow-500/30 px-6 py-3 rounded-2xl shadow-lg shadow-yellow-500/10">
                            <span className="text-2xl">👑</span>
                            <div className="text-left">
                                <p className="text-xs text-slate-400 font-bold uppercase">
                                    Gói hiện tại
                                </p>
                                <p className="text-yellow-400 font-bold text-base">
                                    {user.currentPlan}{" "}
                                    <span className="text-slate-500 mx-2">|</span>{" "}
                                    <span className="text-white font-mono text-sm">
                                        {getDisplayDuration(user.vipValidUntil)}
                                    </span>
                                </p>
                            </div>
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                    {PLANS.map((plan) => (
                        <PlanCard
                            key={plan.id}
                            plan={plan}
                            user={user}
                            onSelect={handleSelectPlan}
                        />
                    ))}
                </div>
            </div>
            <ConfirmModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onConfirm={handleProcessUpgrade}
                title="Xác nhận đăng ký VIP"
                message={`Bạn có chắc muốn dùng ${selectedPlan?.price?.toLocaleString()}đ để đăng ký gói ${selectedPlan?.name}?`}
                isLoading={loading}
                confirmColor="warning"
            />
        </div>
    );
}

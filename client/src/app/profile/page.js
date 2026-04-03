"use client";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/ConfirmModal";

// Import Components đã tách
import ProfileHeader from "@/components/profile/ProfileHeader";
import MembershipCard from "@/components/profile/MembershipCard";
import InfoForm from "@/components/profile/InfoForm";
import SecurityForm from "@/components/profile/SecurityForm";

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState("info");
    const [isLoading, setIsLoading] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const dropdownRef = useRef(null);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
        jobTitle: "",
        bio: "",
    });
    const [passData, setPassData] = useState({ oldPass: "", newPass: "", confirmPass: "" });
    const [previewAvatar, setPreviewAvatar] = useState(
        "https://placehold.co/150x150/png?text=Avatar",
    );
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                address: user.address || "",
                jobTitle: user.jobTitle || "",
                bio: user.bio || "",
            });
            if (user.avatar) setPreviewAvatar(user.avatar);
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target))
                setIsDropdownOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const getRegistrationDate = () =>
        user?.vipStartDate ? new Date(user.vipStartDate).toLocaleDateString("vi-VN") : "...";

    const getPackageDuration = () => {
        if (user.vipValidUntil && user.vipStartDate) {
            const diffDays = Math.ceil(
                Math.abs(new Date(user.vipValidUntil) - new Date(user.vipStartDate)) /
                    (1000 * 60 * 60 * 24),
            );
            if (diffDays > 0) return `${diffDays} ngày`;
        }
        const planName = user.currentPlan || "";
        if (planName.includes("1 Năm")) return "365 ngày";
        if (planName.includes("6 Tháng")) return "180 ngày";
        if (planName.includes("3 Tháng")) return "90 ngày";
        return "30 ngày";
    };

    const handleCancelVip = async () => {
        setIsLoading(true);
        try {
            await api.put("/users/cancel-vip");
            toast.success("Đã hủy gói VIP.");
            if (refreshUser) await refreshUser();
            setShowCancelModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi hủy gói");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPreviewAvatar(URL.createObjectURL(file));
            setSelectedFile(file);
        }
    };

    const handleTitleSelect = async (newTitle) => {
        setIsDropdownOpen(false);
        if (newTitle === user.currentTitle) return;
        try {
            await api.put("/auth/update-title", { title: newTitle });
            toast.success(`Đã đổi danh hiệu: ${newTitle}`);
            if (refreshUser) await refreshUser();
        } catch (error) {
            toast.error("Lỗi đổi danh hiệu");
        }
    };

    const handleInfoSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const data = new FormData();
            Object.keys(formData).forEach((key) => data.append(key, formData[key]));
            if (selectedFile) data.append("avatar", selectedFile);
            await api.put("/auth/profile", data, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("Cập nhật thành công!");
            if (refreshUser) await refreshUser();
        } catch (error) {
            toast.error("Lỗi cập nhật profile");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePassSubmit = async (e) => {
        e.preventDefault();
        if (passData.newPass !== passData.confirmPass)
            return toast.error("Mật khẩu xác nhận không khớp");
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!regex.test(passData.newPass))
            return toast.error("Mật khẩu yếu (Cần 8 ký tự, Hoa, Thường, Số, Ký tự đặc biệt)");

        setIsLoading(true);
        try {
            await api.put("/auth/change-password", {
                oldPass: passData.oldPass,
                newPass: passData.newPass,
            });
            toast.success("Đổi mật khẩu thành công!");
            setPassData({ oldPass: "", newPass: "", confirmPass: "" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi đổi mật khẩu");
        } finally {
            setIsLoading(false);
        }
    };

    if (!user)
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
                Loading...
            </div>
        );

    const reputationPercent = Math.min((user.reputation / 200) * 100, 100);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 font-sans">
            <div className="max-w-6xl mx-auto px-4 py-12">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />

                <ProfileHeader
                    user={user}
                    previewAvatar={previewAvatar}
                    onAvatarClick={() => fileInputRef.current.click()}
                    isDropdownOpen={isDropdownOpen}
                    setIsDropdownOpen={setIsDropdownOpen}
                    onTitleSelect={handleTitleSelect}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative z-10">
                    <MembershipCard
                        user={user}
                        dateStr={getRegistrationDate()}
                        durationStr={getPackageDuration()}
                        onCancelVip={() => setShowCancelModal(true)}
                    />

                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-lg flex flex-col justify-center group hover:border-emerald-500/30 transition-colors">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <span className="text-xl">✨</span> Điểm Uy Tín
                            </h3>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-bold border ${user.reputation >= 80 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}
                            >
                                {user.reputation >= 80 ? "Rất tốt" : "Trung bình"}
                            </span>
                        </div>
                        <div className="flex items-end gap-2 mb-3">
                            <span
                                className={`text-5xl font-extrabold ${user.reputation >= 80 ? "text-emerald-400" : user.reputation < 30 ? "text-red-400" : "text-yellow-400"}`}
                            >
                                {user.reputation}
                            </span>
                            <span className="text-sm text-slate-500 mb-2 font-bold">điểm</span>
                        </div>
                        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden mb-3 border border-slate-800/50">
                            <div
                                className={`h-full transition-all duration-1000 ${user.reputation >= 80 ? "bg-emerald-500" : "bg-gradient-to-r from-yellow-500 to-orange-500"}`}
                                style={{ width: `${reputationPercent}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-slate-500">
                            {user.reputation >= 80
                                ? "Bạn được ưu tiên duyệt mượn sách nhanh hơn."
                                : "Hãy trả sách đúng hạn để tăng điểm uy tín."}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="lg:w-1/4">
                        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden sticky top-24 shadow-lg">
                            <button
                                onClick={() => setActiveTab("info")}
                                className={`w-full text-left px-6 py-4 font-bold flex items-center gap-3 transition-colors border-b border-slate-800 ${activeTab === "info" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                            >
                                📝 Thông tin cá nhân
                            </button>
                            <button
                                onClick={() => setActiveTab("security")}
                                className={`w-full text-left px-6 py-4 font-bold flex items-center gap-3 transition-colors ${activeTab === "security" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                            >
                                🔒 Bảo mật & Mật khẩu
                            </button>
                        </div>
                    </div>
                    <div className="flex-1">
                        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-xl animate-fade-in">
                            <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-4">
                                {activeTab === "info" ? "Chỉnh sửa hồ sơ" : "Đổi mật khẩu"}
                            </h2>
                            {activeTab === "info" && (
                                <InfoForm
                                    formData={formData}
                                    setFormData={setFormData}
                                    onSubmit={handleInfoSubmit}
                                    isLoading={isLoading}
                                />
                            )}
                            {activeTab === "security" && (
                                <SecurityForm
                                    passData={passData}
                                    setPassData={setPassData}
                                    onSubmit={handlePassSubmit}
                                    isLoading={isLoading}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <ConfirmModal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                onConfirm={handleCancelVip}
                title="Xác nhận Hủy Gói VIP"
                message="Bạn có chắc chắn muốn hủy gói VIP hiện tại? \n\nLƯU Ý: Thời hạn còn lại sẽ bị mất."
                isLoading={isLoading}
            />
        </div>
    );
}

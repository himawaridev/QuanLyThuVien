"use client";
import api from "@/lib/axios";
import toast from "react-hot-toast";

export default function UserTable({ users, onRefresh }) {
    const handleBan = async (id, isBanned) => {
        if (!confirm(isBanned ? "Mở khóa user này?" : "Bạn chắc chắn muốn KHÓA tài khoản này?"))
            return;
        try {
            await api.put(`/users/${id}/ban`);
            toast.success("Cập nhật thành công");
            onRefresh();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi");
        }
    };

    return (
        <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 overflow-hidden animate-fade-in-up">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/50 border-b border-slate-700 text-slate-400 font-semibold uppercase">
                    <tr>
                        <th className="p-5">Thành viên</th>
                        <th className="p-5">Thông tin</th>
                        <th className="p-5">Vai trò</th>
                        <th className="p-5">Trạng thái</th>
                        <th className="p-5 text-right">Hành động</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                    {users.map((u) => (
                        <tr key={u._id} className="hover:bg-slate-700/30">
                            <td className="p-5">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={
                                            u.avatar || `https://ui-avatars.com/api/?name=${u.name}`
                                        }
                                        className="w-10 h-10 rounded-full border border-slate-600"
                                    />
                                    <div>
                                        <div className="font-bold text-slate-200">{u.name}</div>
                                        <div className="text-xs text-slate-500">
                                            ID: {u._id.slice(-6)}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="p-5 text-slate-400">
                                <div>📧 {u.email}</div>
                                <div className="text-xs">📞 {u.phone || "---"}</div>
                            </td>
                            <td className="p-5">
                                {u.role === "admin" ? (
                                    <span className="bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded text-xs font-bold border border-indigo-500/30">
                                        ADMIN
                                    </span>
                                ) : (
                                    <span className="text-slate-400">Member</span>
                                )}
                            </td>
                            <td className="p-5">
                                {u.isBanned ? (
                                    <span className="text-red-400 font-bold">🚫 Đã khóa</span>
                                ) : (
                                    <span className="text-emerald-400 font-bold">Hoạt động</span>
                                )}
                            </td>
                            <td className="p-5 text-right">
                                {u.role !== "admin" && (
                                    <button
                                        onClick={() => handleBan(u._id, u.isBanned)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${u.isBanned ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "bg-red-600 hover:bg-red-500 text-white"}`}
                                    >
                                        {u.isBanned ? "Mở khóa" : "Khóa TK"}
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

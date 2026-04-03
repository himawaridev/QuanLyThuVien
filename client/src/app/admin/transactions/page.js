"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";

export default function AdminTransactions() {
    const [transactions, setTransactions] = useState([]);

    const fetchTrans = async () => {
        try {
            const res = await api.get("/transactions/all");
            setTransactions(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchTrans();
    }, []);

    const handleApprove = async (id, status) => {
        try {
            await api.put(`/transactions/${id}/approve`, { status });
            toast.success(status === "success" ? "Đã duyệt nạp tiền!" : "Đã từ chối!");
            fetchTrans();
        } catch (error) {
            toast.error("Lỗi xử lý");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto p-4 md:p-8">
                <h1 className="text-2xl font-bold mb-6">💰 Quản lý Nạp tiền</h1>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-bold border-b">
                            <tr>
                                <th className="p-4">Mã GD</th>
                                <th className="p-4">Người dùng</th>
                                <th className="p-4">Số tiền</th>
                                <th className="p-4">Thời gian</th>
                                <th className="p-4">Trạng thái</th>
                                <th className="p-4 text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {transactions.map((tr) => (
                                <tr key={tr._id} className="hover:bg-gray-50">
                                    <td className="p-4 font-mono text-xs">{tr.code}</td>
                                    <td className="p-4">
                                        <div className="font-bold">{tr.user?.name}</div>
                                        <div className="text-xs text-gray-500">
                                            {tr.user?.email}
                                        </div>
                                    </td>
                                    <td className="p-4 font-bold text-green-600">
                                        +{tr.amount.toLocaleString()}đ
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">
                                        {new Date(tr.createdAt).toLocaleString("vi-VN")}
                                    </td>
                                    <td className="p-4">
                                        {tr.status === "pending" && (
                                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">
                                                ⏳ Chờ duyệt
                                            </span>
                                        )}
                                        {tr.status === "success" && (
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
                                                ✅ Thành công
                                            </span>
                                        )}
                                        {tr.status === "failed" && (
                                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">
                                                ❌ Thất bại
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        {tr.status === "pending" && (
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleApprove(tr._id, "success")}
                                                    className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-green-700"
                                                >
                                                    Duyệt
                                                </button>
                                                <button
                                                    onClick={() => handleApprove(tr._id, "failed")}
                                                    className="bg-red-500 text-white px-3 py-1 rounded text-xs font-bold hover:bg-red-600"
                                                >
                                                    Hủy
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

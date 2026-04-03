"use client";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend,
} from "recharts";

export default function AnalyticsChart({ transactions, loans }) {
    // 1. Hàm xử lý dữ liệu: Nhóm theo 7 ngày gần nhất
    const processData = () => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d.toISOString().split("T")[0]); // YYYY-MM-DD
        }

        return days.map((date) => {
            // Tính doanh thu trong ngày
            const revenue = transactions
                .filter(
                    (t) =>
                        t.status === "success" &&
                        t.type === "deposit" &&
                        t.createdAt.startsWith(date),
                )
                .reduce((sum, t) => sum + t.amount, 0);

            // Tính số sách mượn trong ngày
            const borrowed = loans.filter((l) => l.borrowDate.startsWith(date)).length;

            // Format ngày hiển thị (VD: 20/10)
            const displayDate = date.split("-").slice(1).reverse().join("/");

            return { name: displayDate, revenue, borrowed };
        });
    };

    const data = processData();

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-fade-in-up">
            {/* Biểu đồ Doanh Thu (Area Chart) */}
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
                <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
                    💰 Xu hướng Nạp tiền (7 ngày)
                </h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#1e293b",
                                    borderColor: "#334155",
                                    color: "#f1f5f9",
                                }}
                                itemStyle={{ color: "#10B981" }}
                                formatter={(value) => `${value.toLocaleString()}đ`}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#10B981"
                                fillOpacity={1}
                                fill="url(#colorRevenue)"
                                name="Doanh thu"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Biểu đồ Mượn Sách (Bar Chart) */}
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
                <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
                    📚 Tần suất Mượn sách
                </h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#1e293b",
                                    borderColor: "#334155",
                                    color: "#f1f5f9",
                                }}
                            />
                            <Legend />
                            <Bar
                                dataKey="borrowed"
                                name="Lượt mượn"
                                fill="#6366f1"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

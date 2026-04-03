const Transaction = require("../models/Transaction");
const User = require("../models/User");

const handleCassoWebhook = async (req, res) => {
    try {
        // Log dữ liệu nhận được để dễ debug
        console.log("🔔 Casso Webhook Data:", JSON.stringify(req.body));

        if (!req.body || !req.body.data) {
            return res.status(200).json({ message: "No data" });
        }

        const transactions = req.body.data;

        for (const trans of transactions) {
            const content = trans.description; // VD: "NAP 123456 ..."
            const amount = trans.amount;

            // --- QUAN TRỌNG: BỎ QUA GIAO DỊCH TEST CỦA CASSO ---
            if (content.includes("giao dich thu nghiem")) {
                console.log("⚠️ Bỏ qua giao dịch test của Casso");
                continue;
            }

            // REGEX CHUẨN: Tìm chữ NAP (hoa/thường), có thể có dấu cách, sau đó là số
            const match = content.match(/NAP\s*(\d+)/i);

            if (match) {
                // match[1] là phần số. Ví dụ: content là "Nap 888 abc" -> match[1] = "888"
                // Ghép lại thành mã chuẩn trong DB: "NAP888"
                const transCode = `NAP${match[1]}`;

                console.log(`🔍 Phát hiện mã nạp: ${transCode} - Số tiền: ${amount}`);

                // Tìm giao dịch đang chờ (Pending)
                const dbTrans = await Transaction.findOne({ code: transCode, status: "pending" });

                if (dbTrans) {
                    // Kiểm tra số tiền (Cho phép sai số nhỏ hoặc >=)
                    if (amount >= dbTrans.amount) {
                        const user = await User.findById(dbTrans.user);
                        if (user) {
                            user.balance = (user.balance || 0) + amount;
                            await user.save();
                        }

                        dbTrans.status = "success";
                        await dbTrans.save();

                        console.log(`✅ Đã cộng ${amount}đ cho user ${user.name}`);
                    } else {
                        console.log(
                            `❌ Số tiền không đủ. Yêu cầu: ${dbTrans.amount}, Thực nhận: ${amount}`,
                        );
                    }
                } else {
                    console.log(`⚠️ Không tìm thấy đơn hàng pending nào có mã ${transCode}`);
                }
            }
        }

        res.status(200).json({ success: true });
    } catch (error) {
        console.error("Lỗi Webhook:", error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { handleCassoWebhook };

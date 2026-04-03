const Transaction = require("../models/Transaction");
const User = require("../models/User");

// 1. User tạo yêu cầu nạp tiền
const createDepositRequest = async (req, res) => {
    try {
        const { amount } = req.body;
        if (amount < 1000) return res.status(400).json({ message: "Số tiền tối thiểu 1.000đ" });

        // Tạo mã giao dịch ngẫu nhiên
        const transactionCode = `NAP${Math.floor(100000 + Math.random() * 900000)}`;

        const newTrans = new Transaction({
            user: req.user.id,
            amount,
            type: "deposit",
            status: "pending",
            code: transactionCode,
        });

        await newTrans.save();
        res.json({
            message: "Đã tạo yêu cầu nạp tiền. Vui lòng chờ Admin duyệt.",
            transaction: newTrans,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Admin lấy danh sách giao dịch
const getAllTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate("user", "name email") // Lấy thông tin người nạp
            .sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        console.error("Lỗi getAllTransactions:", error);
        res.status(500).json({ message: error.message });
    }
};

// 3. Admin duyệt giao dịch (Cộng tiền thật)
const approveTransaction = async (req, res) => {
    try {
        const { id } = req.params; // ID giao dịch
        const { status } = req.body; // 'success' hoặc 'failed'

        // 1. Tìm giao dịch
        const trans = await Transaction.findById(id);
        if (!trans) {
            return res.status(404).json({ message: "Giao dịch không tồn tại" });
        }

        // 2. Kiểm tra nếu đã xử lý rồi thì thôi
        if (trans.status !== "pending") {
            return res.status(400).json({ message: "Giao dịch này đã được xử lý trước đó!" });
        }

        // 3. Cập nhật trạng thái
        trans.status = status;
        await trans.save();

        // 4. Nếu là 'success' (Duyệt) -> Cộng tiền cho User
        if (status === "success") {
            const user = await User.findById(trans.user);
            if (user) {
                user.balance = (user.balance || 0) + trans.amount;
                await user.save();
            }
        }

        res.json({ message: `Đã cập nhật trạng thái: ${status}`, transaction: trans });
    } catch (error) {
        console.error("Lỗi duyệt giao dịch:", error);
        res.status(500).json({ message: "Lỗi Server khi duyệt giao dịch" });
    }
};

// HÀM MỚI: KIỂM TRA TRẠNG THÁI GIAO DỊCH (Cho Frontend hỏi)
const checkTransactionStatus = async (req, res) => {
    try {
        const { code } = req.params; // Lấy mã NAPxxxxx
        const trans = await Transaction.findOne({ code });

        if (!trans) {
            return res.status(404).json({ message: "Giao dịch không tồn tại" });
        }

        // Trả về trạng thái: pending, success, failed
        res.json({ status: trans.status });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- HÀM MỚI: LẤY LỊCH SỬ CỦA USER ĐANG LOGIN ---
const getMyTransactions = async (req, res) => {
    try {
        // Tìm giao dịch của chính user đang đăng nhập
        const transactions = await Transaction.find({ user: req.user.id }).sort({ createdAt: -1 }); // Mới nhất lên đầu

        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 👇 HÀM MỚI: TỪ CHỐI GIAO DỊCH
const rejectTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { note } = req.body; // Lý do từ chối từ Frontend gửi lên

        const transaction = await Transaction.findById(id);
        if (!transaction) {
            return res.status(404).json({ message: "Không tìm thấy giao dịch" });
        }

        // Chỉ được từ chối nếu đang ở trạng thái chờ
        if (transaction.status !== "pending") {
            return res.status(400).json({ message: "Giao dịch này đã được xử lý trước đó" });
        }

        // Cập nhật trạng thái
        transaction.status = "failed"; // Hoặc "rejected"
        // Ghi thêm lý do vào nội dung để dễ tra cứu sau này
        if (note) {
            transaction.description = `${transaction.description} (Lý do hủy: ${note})`;
        }

        await transaction.save();

        res.json({ message: "Đã từ chối giao dịch thành công", transaction });
    } catch (error) {
        console.error("Lỗi Reject:", error);
        res.status(500).json({ message: "Lỗi Server: " + error.message });
    }
};

module.exports = {
    createDepositRequest,
    getAllTransactions,
    approveTransaction,
    checkTransactionStatus,
    getMyTransactions,
    rejectTransaction,
};

const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["deposit", "fine"], default: "deposit" }, // nạp tiền hoặc trừ tiền phạt
    status: { type: String, enum: ["pending", "success", "failed"], default: "pending" }, // Chờ duyệt / Thành công / Thất bại
    code: { type: String, required: true }, // Mã giao dịch (VD: NAP12345)
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Transaction", transactionSchema);

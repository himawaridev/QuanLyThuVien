const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema({
    // 1. Chỉ giữ lại 'user', bỏ 'borrower' vì bị trùng lặp
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    // 2. Sách được mượn
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true,
    },
    // 3. Bỏ 'copyId' (vì ta đang quản lý theo số lượng tồn kho copiesCount)
    // Nếu sau này bạn muốn quản lý mã vạch từng cuốn thì thêm lại sau.

    // 4. Ngày mượn
    borrowDate: {
        type: Date,
        default: Date.now,
    },
    // 5. Hạn trả (Ngày hẹn trả)
    dueDate: {
        type: Date,
        required: true,
    },
    // 6. Ngày trả thực tế (Khi nào trả mới cập nhật, mặc định null)
    returnDate: {
        type: Date,
        default: null,
    },
    status: {
        type: String,
        enum: ["borrowed", "returned", "overdue", "lost"],
        default: "borrowed",
    },
});

module.exports = mongoose.model("Loan", loanSchema);

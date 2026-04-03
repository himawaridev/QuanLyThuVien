const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        // --- THÔNG TIN CƠ BẢN ---
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["user", "admin", "root", "manager"],
            default: "user",
        },

        // --- THÔNG TIN CÁ NHÂN ---
        phone: { type: String, default: "" },
        address: { type: String, default: "" },
        avatar: { type: String, default: "" },

        // --- VÍ TIỀN & ĐIỂM SỐ ---
        balance: { type: Number, default: 0 },
        reputation: { type: Number, default: 100 },

        isBanned: {
            type: Boolean,
            default: false,
        },

        // --- TRẠNG THÁI ---
        isActive: {
            type: Boolean,
            default: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },

        // --- XÁC THỰC EMAIL (VERIFY) ---
        isVerified: {
            type: Boolean,
            default: false,
        },
        emailVerificationToken: String,
        // 👇 BỔ SUNG TRƯỜNG NÀY
        emailVerificationExpire: Date,

        // --- QUÊN MẬT KHẨU (RESET PASS) ---
        resetPasswordToken: String,
        resetPasswordExpire: Date,
        bio: { type: String, default: "" }, // Chữ ký / Giới thiệu
        jobTitle: { type: String, default: "" }, // Nghề nghiệp

        booksReadCount: { type: Number, default: 0 }, // Đếm số lần trả sách đúng hạn
        titles: {
            type: [String],
            default: ["Thành viên mới"], // Ai mới vào cũng có danh hiệu này
        },
        currentTitle: {
            type: String,
            default: "Thành viên mới",
        },
        currentPlan: {
            type: String,
            default: "Thành viên thường", // Mặc định khi chưa đăng ký
        },
        vipStartDate: { type: Date, default: null },
        isVip: {
            type: Boolean,
            default: false,
        },
        courses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Course",
            },
        ],
    },
    { timestamps: true },
); // Thêm timestamps để tự động có createdAt, updatedAt chuẩn

// Hàm so sánh mật khẩu
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);

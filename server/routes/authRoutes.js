const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const upload = require("../config/cloudinary");
const userController = require("../controllers/userController");
const User = require("../models/User"); // Import Model để dùng cho route /me

// ================= AUTH ROUTES =================

// 1. Đăng ký & Đăng nhập (Public)
router.post("/register", authController.register);
router.post("/login", authController.login);

// 👇 2. THÊM 2 ROUTE NÀY ĐỂ SỬA LỖI 404 QUÊN MẬT KHẨU
router.post("/forgot-password", authController.forgotPassword);
router.put("/reset-password/:resetToken", authController.resetPassword);

// Dùng method PUT vì ta đang cập nhật trạng thái user
router.put("/verify-email/:token", authController.verifyEmail);

// 3. Lấy thông tin User hiện tại (Private - Cần Token)
// (Logic này đã sửa để lấy full thông tin từ DB, tránh lỗi F5 bị văng)
router.get("/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User không tồn tại" });
        }
        res.json(user);
    } catch (error) {
        console.error("Lỗi route /me:", error.message);
        res.status(500).json({ message: "Lỗi Server" });
    }
});

// 4. Cập nhật Profile & Đổi mật khẩu (Private)
router.put("/profile", auth, upload.single("avatar"), authController.updateProfile);
router.put("/change-password", auth, authController.changePassword);

// 5. Nạp tiền (Private - Gọi sang userController)
router.post("/top-up", auth, userController.topUpBalance);

router.put("/update-title", auth, authController.updateTitle);

module.exports = router;

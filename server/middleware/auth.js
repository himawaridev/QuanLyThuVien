const jwt = require("jsonwebtoken");
const User = require("../models/User");

// 1. Định nghĩa hàm Auth
const auth = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select("-password");

            if (!user) return res.status(401).json({ message: "Không tìm thấy người dùng" });

            // Logic kiểm tra VIP hết hạn
            if (user.isVip && user.vipValidUntil) {
                if (new Date() > new Date(user.vipValidUntil)) {
                    user.isVip = false;
                    user.vipValidUntil = null;
                    await user.save();
                    console.log(`[System] Auto-revoke VIP: ${user.email}`);
                }
            }

            req.user = user;
            next();
        } catch (error) {
            console.error("Auth Error:", error.message);
            res.status(401).json({ message: "Token không hợp lệ" });
        }
    } else {
        res.status(401).json({ message: "Thiếu token xác thực" });
    }
};

// 2. Định nghĩa hàm Admin
auth.admin = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        res.status(403).json({ message: "Yêu cầu quyền Admin" });
    }
};

// 3. Export trực tiếp hàm auth (như cũ)
// Lúc này auth là hàm, nhưng có thêm thuộc tính auth.admin
module.exports = auth;

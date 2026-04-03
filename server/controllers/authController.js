const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto"); // ✅ Thư viện cần cho Quên mật khẩu
const sendEmail = require("../utils/sendEmail");

// --- HÀM TẠO TOKEN CHUẨN ---
const generateToken = (userId) => {
    // Payload: { id: ... } khớp với Middleware decoded.id
    const payload = {
        id: userId,
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

// ================= REGISTER =================
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: "Email đã tồn tại" });

        // Validate password (giữ nguyên code cũ của bạn)
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordRegex.test(password))
            return res.status(400).json({ message: "Mật khẩu quá yếu..." });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 👇 TẠO TOKEN XÁC THỰC
        const verifyToken = crypto.randomBytes(20).toString("hex");
        const verifyTokenHash = crypto.createHash("sha256").update(verifyToken).digest("hex");

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: "user",
            balance: 0,

            // 👇 QUAN TRỌNG
            isVerified: false,
            emailVerificationToken: verifyTokenHash,
            emailVerificationExpire: Date.now() + 24 * 60 * 60 * 1000, // Hết hạn sau 24h
        });

        await newUser.save();

        // 👇 GỬI EMAIL
        const verifyUrl = `http://localhost:3000/verify-email/${verifyToken}`;
        const message = `
            <h1>Xác thực tài khoản thư viện</h1>
            <p>Cảm ơn bạn đã đăng ký. Vui lòng click vào link dưới đây để kích hoạt tài khoản:</p>
            <a href="${verifyUrl}" clicktracking=off>${verifyUrl}</a>
        `;

        try {
            await sendEmail({
                to: newUser.email,
                subject: "Xác thực tài khoản",
                text: message,
            });
        } catch (err) {
            console.log("Lỗi gửi mail verify:", err);
            // Vẫn cho đăng ký thành công, nhưng user phải yêu cầu gửi lại mail sau
        }

        // Tạo token đăng nhập để user vào được luôn (nhưng ở trạng thái chưa verify)
        const token = generateToken(newUser._id);

        res.json({
            token,
            user: { ...newUser._doc, id: newUser._id },
            message: "Đăng ký thành công! Vui lòng kiểm tra email để kích hoạt tài khoản.",
        });
    } catch (error) {
        console.error("Lỗi Register:", error);
        res.status(500).json({ message: "Lỗi Server" });
    }
};

// ================= NEW: XÁC THỰC EMAIL (HÀM MỚI) =================
const verifyEmail = async (req, res) => {
    try {
        // Lấy token từ URL (Frontend gửi lên)
        const token = req.params.token;

        // Hash lại token để so sánh với DB
        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        // Tìm user có token này và chưa hết hạn
        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Link xác thực không hợp lệ hoặc đã hết hạn" });
        }

        // Kích hoạt tài khoản
        user.isVerified = true;
        user.emailVerificationToken = undefined; // Xóa token đi
        user.emailVerificationExpire = undefined;

        await user.save();

        res.json({
            success: true,
            message: "Xác thực email thành công! Tài khoản đã được kích hoạt.",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= LOGIN =================
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("---- LOG LOGIN ----");

        // 1. Kiểm tra input
        if (!email || !password) {
            return res.status(400).json({ message: "Vui lòng nhập đầy đủ email và mật khẩu" });
        }

        // 2. Tìm user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Email hoặc mật khẩu không chính xác" });
        }

        // 3. Kiểm tra mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Email hoặc mật khẩu không chính xác" });
        }

        // 4. Kiểm tra khóa tài khoản (Admin khóa hoặc User tự khóa)
        if (user.isActive === false || user.isBanned === true) {
            return res
                .status(403)
                .json({ message: "Tài khoản của bạn đã bị khóa hoặc vô hiệu hóa." });
        }

        // 5. [TÙY CHỌN] Chặn đăng nhập nếu chưa xác thực email
        // 👇 Nếu bạn muốn BẮT BUỘC xác thực mới được vào, hãy bỏ comment đoạn này:
        if (!user.isVerified) {
            return res.status(401).json({
                message: "Tài khoản chưa được xác thực. Vui lòng kiểm tra email để kích hoạt!",
            });
        }

        // 6. Tạo Token
        const token = generateToken(user._id);
        console.log("Login thành công:", email);

        // 7. Trả về kết quả
        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                balance: user.balance,
                isVerified: user.isVerified, // 👈 QUAN TRỌNG: Trả về trạng thái xác thực để Frontend xử lý
            },
            message: "Đăng nhập thành công!",
        });
    } catch (error) {
        console.error("Lỗi Login:", error);
        res.status(500).json({ message: "Lỗi Server khi đăng nhập" });
    }
};

// ================= FORGOT PASSWORD (GỬI EMAIL) =================
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "Email không tồn tại trong hệ thống" });
        }

        // Tạo token ngẫu nhiên
        const resetToken = crypto.randomBytes(20).toString("hex");

        // Hash token lưu vào DB
        user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");

        // Hết hạn sau 10 phút
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

        await user.save();

        // URL Reset (Frontend)
        const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;

        const message = `
            <h1>Yêu cầu đặt lại mật khẩu</h1>
            <p>Vui lòng click vào link sau để đặt lại mật khẩu:</p>
            <a href="${resetUrl}" clicktracking=off>${resetUrl}</a>
            <p>Link hết hạn sau 10 phút.</p>
        `;

        try {
            await sendEmail({
                to: user.email,
                subject: "Đặt lại mật khẩu - Thư viện",
                text: message,
            });

            console.log("Reset Link (Dev):", resetUrl); // Log link ra console để test nếu chưa có email server
            res.json({ success: true, message: "Email hướng dẫn đã được gửi!" });
        } catch (error) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ message: "Không thể gửi email, vui lòng thử lại" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= RESET PASSWORD (ĐẶT LẠI PASS MỚI) =================
const resetPassword = async (req, res) => {
    try {
        // Hash token từ URL để so sánh
        const resetPasswordToken = crypto
            .createHash("sha256")
            .update(req.params.resetToken)
            .digest("hex");

        // Tìm user
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
        }

        // Validate password mới
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordRegex.test(req.body.password)) {
            return res.status(400).json({
                message: "Mật khẩu phải có: 8 ký tự, Hoa, Thường, Số, Ký tự đặc biệt.",
            });
        }

        // Hash mật khẩu mới
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);

        // Xóa token
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.json({ success: true, message: "Mật khẩu đã được đặt lại thành công!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= USER PROFILE ACTIONS =================
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, bio, jobTitle } = req.body;

        // Tìm user theo ID
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User không tồn tại" });

        // Cập nhật thông tin text
        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (address) user.address = address;

        // 👇 Cập nhật thông tin mới
        if (bio !== undefined) user.bio = bio;
        if (jobTitle !== undefined) user.jobTitle = jobTitle;

        // 👇 XỬ LÝ ẢNH (QUAN TRỌNG)
        // Middleware upload sẽ trả về thông tin file trong req.file
        // Cloudinary trả về link ảnh trong req.file.path
        if (req.file) {
            user.avatar = req.file.path;
        }

        await user.save();

        // Trả về user mới nhất để Frontend cập nhật ngay lập tức
        res.json({
            message: "Cập nhật thành công!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                balance: user.balance,
                phone: user.phone,
                address: user.address,
                bio: user.bio,
                jobTitle: user.jobTitle,
                isVerified: user.isVerified,
            },
        });
    } catch (error) {
        console.error("Lỗi update profile:", error);
        res.status(500).json({ message: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { oldPass, newPass } = req.body;
        const user = await User.findById(req.user._id);

        const isMatch = await bcrypt.compare(oldPass, user.password);
        if (!isMatch) return res.status(400).json({ message: "Mật khẩu cũ không đúng" });

        // Validate password mới ở đây luôn cho chắc
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordRegex.test(newPass)) {
            return res.status(400).json({ message: "Mật khẩu mới quá yếu." });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPass, salt);

        await user.save();
        res.json({ message: "Đổi mật khẩu thành công!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const toggleBanUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User không tồn tại" });

        if (user.role === "admin") return res.status(400).json({ message: "Không thể khóa Admin" });

        user.isBanned = !user.isBanned;

        await user.save();
        res.json({
            message: user.isBanned ? "Đã khóa tài khoản" : "Đã mở khóa",
            user,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 👇 API ĐỔI DANH HIỆU HIỂN THỊ
const updateTitle = async (req, res) => {
    try {
        const { title } = req.body;
        const user = await User.findById(req.user.id);

        // Kiểm tra xem user có sở hữu danh hiệu đó không
        if (!user.titles.includes(title)) {
            return res.status(400).json({ message: "Bạn chưa mở khóa danh hiệu này!" });
        }

        user.currentTitle = title;
        await user.save();

        res.json({ message: "Đổi danh hiệu thành công!", currentTitle: title });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    updateProfile,
    changePassword,
    getAllUsers,
    toggleBanUser,
    forgotPassword,
    resetPassword,
    verifyEmail,
    updateTitle,
};

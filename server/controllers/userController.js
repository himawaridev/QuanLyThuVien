// 👇 QUAN TRỌNG: Phải import Model User, nếu thiếu dòng này sẽ báo lỗi 500 ngay
const User = require("../models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// --- 1. HÀM LẤY DANH SÁCH USER (Cho Admin) ---
const getAllUsers = async (req, res) => {
    try {
        // Lấy tất cả user, ẩn trường password, sắp xếp mới nhất lên đầu
        const users = await User.find().select("-password").sort({ createdAt: -1 });

        res.json(users);
    } catch (error) {
        console.error("Lỗi getAllUsers:", error); // In lỗi ra terminal để debug
        res.status(500).json({ message: "Lỗi Server khi lấy danh sách User" });
    }
};

// --- 2. HÀM NẠP TIỀN (Giữ lại để không lỗi router) ---
const topUpBalance = async (req, res) => {
    try {
        const { amount } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) return res.status(404).json({ message: "User không tồn tại" });

        // Cộng tiền
        user.balance = (user.balance || 0) + Number(amount);
        await user.save();

        res.json({ message: "Nạp tiền thành công", balance: user.balance });
    } catch (error) {
        console.error("Lỗi TopUp:", error);
        res.status(500).json({ message: error.message });
    }
};

// 👇 HÀM MỚI: CẤP / THU HỒI TÍCH VÀNG
const toggleVipUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User không tồn tại" });

        // Đảo ngược trạng thái VIP
        user.isVip = !user.isVip;

        // Tặng thêm điểm uy tín khi lên VIP (Optional)
        if (user.isVip) {
            user.reputation += 20;
        }

        await user.save();

        res.json({
            message: user.isVip ? "Đã cấp Tích Vàng (VIP) thành công!" : "Đã thu hồi Tích Vàng.",
            user,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 1. USER TỰ NÂNG CẤP VIP (Mất tiền trong ví)
const upgradeToVip = async (req, res) => {
    try {
        const { plan } = req.body;
        const user = await User.findById(req.user.id);

        // 1. Định nghĩa lại các gói cước (Đảm bảo khớp với Frontend)
        const PLANS = {
            "1m": {
                price: 35000,
                days: 30,
                name: "Gói 1 Tháng",
                bonusReputation: 20,
                bonusTitle: "VIP Khởi Đầu",
            },
            "3m": {
                price: 90000,
                days: 90,
                name: "Gói 3 Tháng",
                bonusReputation: 50,
                bonusTitle: "VIP Sành Điệu",
            },
            "6m": {
                price: 160000,
                days: 180,
                name: "Gói 6 Tháng",
                bonusReputation: 100,
                bonusTitle: "VIP Cao Cấp",
            },
            "1y": {
                price: 300000,
                days: 365,
                name: "Gói 1 Năm",
                bonusReputation: 250,
                bonusTitle: "Đại Gia Thư Viện",
            },
        };

        if (!PLANS[plan]) {
            return res.status(400).json({ message: "Gói dịch vụ không hợp lệ." });
        }

        const selectedPlan = PLANS[plan];

        // 👇 [QUAN TRỌNG] CHẶN MUA NẾU ĐANG LÀ VIP (Bắt buộc phải hủy trước)
        if (user.isVip) {
            return res.status(400).json({
                message:
                    "Bạn đang sử dụng gói VIP. Vui lòng hủy gói hiện tại trong Profile trước khi đăng ký gói mới!",
            });
        }

        // Kiểm tra số dư
        if (user.balance < selectedPlan.price) {
            return res.status(400).json({ message: "Số dư không đủ. Vui lòng nạp thêm tiền!" });
        }

        // --- BẮT ĐẦU XỬ LÝ MUA MỚI ---

        // 1. Trừ tiền
        user.balance -= selectedPlan.price;

        // 2. Set trạng thái VIP
        user.isVip = true;
        user.currentPlan = selectedPlan.name;

        // 3. 👇 [QUAN TRỌNG] Tính ngày hết hạn TỪ HÔM NAY (Không cộng dồn)
        const now = new Date();
        const expirationDate = new Date(now);
        expirationDate.setDate(now.getDate() + selectedPlan.days);
        user.vipValidUntil = expirationDate;
        user.vipStartDate = now;

        // 4. Cộng uy tín
        user.reputation += selectedPlan.bonusReputation;

        // 5. Tặng danh hiệu (Nếu chưa có)
        if (!user.titles.includes(selectedPlan.bonusTitle)) {
            user.titles.push(selectedPlan.bonusTitle);
        }

        // Tự động đeo danh hiệu mới luôn cho ngầu (Optional)
        user.currentTitle = selectedPlan.bonusTitle;

        await user.save();

        res.json({
            message: `Đăng ký ${selectedPlan.name} thành công!`,
            user,
        });
    } catch (error) {
        console.error("Lỗi upgradeToVip:", error); // Log ra terminal để debug nếu có lỗi
        res.status(500).json({ message: "Lỗi Server: " + error.message });
    }
};

const cancelVip = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user.isVip) {
            return res.status(400).json({ message: "Bạn không phải là VIP." });
        }

        // --- 1. XÁC ĐỊNH DANH HIỆU CẦN THU HỒI ---
        // (Phải khớp chính xác tên gói và danh hiệu trong hàm upgradeToVip)
        const PLAN_TITLES = {
            "Gói 1 Tháng": "VIP Khởi Đầu",
            "Gói 3 Tháng": "VIP Sành Điệu",
            "Gói 6 Tháng": "VIP Cao Cấp",
            "Gói 1 Năm": "Đại Gia Thư Viện",
        };

        const titleToRemove = PLAN_TITLES[user.currentPlan];

        // --- 2. THU HỒI DANH HIỆU ---
        if (titleToRemove) {
            // Lọc bỏ danh hiệu của gói đó ra khỏi danh sách
            user.titles = user.titles.filter((title) => title !== titleToRemove);

            // Nếu user đang đeo danh hiệu đó -> Reset về mặc định
            if (user.currentTitle === titleToRemove) {
                user.currentTitle = "Thành viên mới"; // Hoặc danh hiệu mặc định khác
            }
        }

        // --- 3. HỦY GÓI & THỜI GIAN (RESET VỀ THƯỜNG) ---
        user.isVip = false;
        user.vipValidUntil = null; // Xóa ngày hết hạn (Mất thời gian còn lại)
        user.vipStartDate = null;
        user.currentPlan = "Thành viên thường";

        await user.save();

        res.json({
            message: titleToRemove
                ? `Đã hủy gói VIP và thu hồi danh hiệu "${titleToRemove}".`
                : "Đã hủy gói VIP thành công.",
            user,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. ADMIN CHỈNH ĐIỂM UY TÍN (Để test hoặc phạt)
const setReputation = async (req, res) => {
    try {
        const { email, point } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ message: "Không tìm thấy user với email này" });

        user.reputation = parseInt(point);
        await user.save();

        res.json({ message: `Đã set uy tín của ${user.name} thành ${point}`, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Lấy thông tin công khai của user khác
const getPublicProfile = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Kiểm tra kỹ định dạng ID MongoDB
        // Nếu ID không hợp lệ (ví dụ bị thiếu ký tự, dư ký tự...) -> Trả về 404 luôn
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: "Người dùng không tồn tại (Invalid ID)" });
        }

        // 2. Tìm User trong DB
        const user = await User.findById(id).select(
            "name avatar bio jobTitle reputation titles currentTitle isVip vipValidUntil vipStartDate createdAt isVerified",
        );

        // 3. Nếu ID đúng định dạng nhưng không tìm thấy user (đã bị xóa)
        if (!user) {
            return res.status(404).json({ message: "Người dùng không tồn tại" });
        }

        res.json(user);
    } catch (error) {
        // Log lỗi ra terminal của server để bạn dễ debug
        console.error("Lỗi getPublicProfile:", error);
        res.status(500).json({ message: "Lỗi Server: " + error.message });
    }
};

// 👇 Export đầy đủ các hàm
module.exports = {
    getAllUsers,
    topUpBalance,
    toggleVipUser,
    upgradeToVip,
    setReputation,
    cancelVip,
    getPublicProfile,
};

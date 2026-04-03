const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transactionController");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// 1. Tạo yêu cầu nạp tiền
router.post("/deposit", auth, transactionController.createDepositRequest);

// 2. 👇 QUAN TRỌNG: Route lấy lịch sử giao dịch cá nhân (SỬA LỖI TẠI ĐÂY)
// Phải đặt route này TRƯỚC các route có tham số :id để tránh bị nhầm lẫn
router.get("/my-transactions", auth, transactionController.getMyTransactions);

// 3. Kiểm tra trạng thái giao dịch (Frontend gọi khi đang chờ)
router.get("/check-status/:code", transactionController.checkTransactionStatus);

// --- CÁC ROUTE ADMIN ---
router.get("/all", auth, admin, transactionController.getAllTransactions);
router.put("/:id/approve", auth, admin, transactionController.approveTransaction);
router.put("/:id/reject", auth, admin, transactionController.rejectTransaction);

module.exports = router;

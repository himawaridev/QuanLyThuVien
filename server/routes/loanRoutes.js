const express = require("express");
const router = express.Router();
const loanController = require("../controllers/loanController");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// ================= USER ROUTES =================

// 1. Mượn sách
router.post("/borrow", auth, loanController.borrowBook);

// 2. Trả sách Online (User tự trả)
router.post("/return-online", auth, loanController.returnBook);

// 3. Xem sách đang mượn
router.get("/my-loans", auth, loanController.getMyLoans);

// ================= ADMIN ROUTES =================

// 4. Lấy tất cả phiếu mượn (Cho Admin Dashboard)
router.get("/all", auth, admin, loanController.getAllLoans);

// 5. Gia hạn sách (PUT)
// 👇 Lỗi của bạn có thể nằm ở đây nếu loanController.extendLoan bị undefined
router.put("/:id/extend", auth, admin, loanController.extendLoan);

// 6. Báo mất sách (PUT)
router.put("/:id/lost", auth, admin, loanController.reportLost);

// 7. Trả sách (Admin xác nhận tại quầy - Dùng chung hàm returnBook)
router.post("/return", auth, admin, loanController.returnBook);

// Frontend gọi: api.put("/loans/return", { loanId: ... })
router.put("/return", auth, loanController.returnBook);

module.exports = router;

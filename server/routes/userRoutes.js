const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// Route nạp tiền
router.post("/top-up", auth, userController.topUpBalance);

// SỬA LẠI DÒNG NÀY
// Đổi "/all" thành "/" để khớp với api.get("/users") ở frontend
router.get("/", auth, admin, userController.getAllUsers);
router.get("/all", auth, admin, userController.getAllUsers);

// ROUTE CẤP VIP (CHỈ ADMIN MỚI ĐƯỢC GỌI)
router.put("/:id/vip", auth, admin, userController.toggleVipUser);

// 👇 Route cho User mua VIP
router.post("/upgrade-vip", auth, userController.upgradeToVip);

// 👇 Route cho Admin chỉnh điểm uy tín (Để test)
router.post("/set-reputation", auth, admin, userController.setReputation);
router.put("/cancel-vip", auth, userController.cancelVip);

router.get("/:id/public-profile", userController.getPublicProfile);

module.exports = router;

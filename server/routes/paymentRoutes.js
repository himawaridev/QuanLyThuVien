const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Lưu ý: Không dùng middleware 'auth' ở đây vì Casso gọi, không phải user
router.post("/casso-webhook", paymentController.handleCassoWebhook);

module.exports = router;

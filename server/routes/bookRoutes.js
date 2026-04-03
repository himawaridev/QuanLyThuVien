const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const upload = require("../config/cloudinary");

// --- CÁC ROUTE CỤ THỂ PHẢI ĐẶT TRÊN ---
router.get("/", bookController.getAllBooks);

// --- ROUTE LẤY CHI TIẾT (Dùng tham số :id) ---
// Dòng này bắt buộc phải có để trang chi tiết hoạt động
router.get("/:id", bookController.getBookById);
// ----------------------------------------------

// --- CÁC ROUTE KHÁC ---
router.post("/", auth, admin, upload.single("image"), bookController.createBook);
router.put("/:id", auth, admin, upload.single("image"), bookController.updateBook);
router.delete("/:id", auth, admin, bookController.deleteBook);

router.post("/seed", auth, admin, bookController.seedBooks);
module.exports = router;

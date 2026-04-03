// server/routes/repoRoutes.js
const express = require("express");
const router = express.Router();

// Import các thành phần đã tách
const repoController = require("../controllers/repoController");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

// Định nghĩa Routes
router.get("/", repoController.getAllRepos); // Lấy danh sách
router.get("/:id", repoController.getRepoById); // Lấy chi tiết
router.post("/", auth, upload.single("zipFile"), repoController.createRepo); // Upload
router.put("/:id", auth, upload.single("zipFile"), repoController.updateRepo); // PUT để sửa
router.delete("/:id", auth, repoController.deleteRepo); // DELETE để xóa

module.exports = router;

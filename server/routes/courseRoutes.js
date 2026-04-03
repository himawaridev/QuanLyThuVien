const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const auth = require("../middleware/auth");
const checkAdmin = require("../middleware/checkAdmin");

// 👇 1. IMPORT MULTER VÀ PATH
const multer = require("multer");
const path = require("path");

// 👇 2. CẤU HÌNH NƠI LƯU ẢNH (QUAN TRỌNG: Đừng quên đoạn này)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/"); // Ảnh sẽ lưu vào thư mục 'uploads' ở server
    },
    filename: function (req, file, cb) {
        // Đặt tên file: course-thời_gian.jpg
        cb(null, "course-" + Date.now() + path.extname(file.originalname));
    },
});

// 👇 3. KHỞI TẠO BIẾN UPLOAD
const upload = multer({ storage: storage });

// --- ĐỊNH NGHĨA CÁC ROUTE ---

// Public Routes
router.get("/", courseController.getAllCourses);
router.get("/:id", auth, courseController.getCourseById); // Auth để check đã mua chưa

// User Routes
router.post("/enroll", auth, courseController.enrollCourse);

// Admin Routes (Có upload ảnh)
// 👇 Bây giờ biến 'upload' đã được định nghĩa ở trên, dòng này sẽ chạy ngon lành
router.post("/", auth, checkAdmin, upload.single("image"), courseController.createCourse);

router.put("/:id", auth, checkAdmin, upload.single("image"), courseController.updateCourse);

router.delete("/:id", auth, checkAdmin, courseController.deleteCourse);

module.exports = router;

const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const auth = require("../middleware/auth");

// POST: Thêm đánh giá (Cần đăng nhập)
router.post("/", auth, reviewController.addReview);

// GET: Lấy đánh giá của sách (Ai cũng xem được)
router.get("/", reviewController.getReviewsByTarget);

// Route Reply (POST /api/reviews/:reviewId/reply)
router.post("/:reviewId/reply", auth, reviewController.replyReview);

// Route Reaction (POST /api/reviews/:reviewId/react)
router.post("/:reviewId/react", auth, reviewController.reactReview);

router.delete("/:id", auth, reviewController.deleteReview);

module.exports = router;

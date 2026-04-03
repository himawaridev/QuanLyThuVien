const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const auth = require("../middleware/auth");
const upload = require("../config/cloudinary");

// Route tạo bài (POST /)
router.post("/", auth, upload.array("images", 10), blogController.createPost);

// Route lấy tất cả (GET /)
router.get("/", blogController.getAllPosts);

// Route lấy chi tiết (GET /:id)
router.get("/:id", blogController.getPostById);

// Route xóa bài (DELETE /api/blogs/:id)
router.delete("/:id", auth, blogController.deletePost);

// Route Like (PUT /api/blogs/:id/like)
router.put("/:id/react", auth, blogController.reactBlogPost);

// Route Bình luận
router.post("/:id/comment", auth, blogController.addComment);

router.delete("/:id/comments/:commentId", auth, blogController.deleteComment); // Xóa Comment
router.put("/:id/comments/:commentId/like", auth, blogController.likeComment); // Like Comment
router.post("/:id/comments/:commentId/reply", auth, blogController.replyComment); // Reply Comment

// 👇 THÊM 2 ROUTE MỚI CHO REPLY:
router.delete("/:id/comments/:commentId/replies/:replyId", auth, blogController.deleteReply);
router.put("/:id/comments/:commentId/replies/:replyId/like", auth, blogController.likeReply);

router.put("/:id", auth, upload.array("images", 10), blogController.updatePost);

module.exports = router;

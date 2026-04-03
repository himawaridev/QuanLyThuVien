const Review = require("../models/Review");
const Book = require("../models/Book");

// 1. Thêm đánh giá
const addReview = async (req, res) => {
    try {
        // Lấy thêm blogId từ body
        const { bookId, blogId, rating, comment } = req.body;

        // Logic chọn đối tượng
        const reviewData = {
            user: req.user.id,
            comment,
            rating: rating || 0, // Nếu là blog thì rating = 0
        };

        if (bookId) reviewData.book = bookId;
        if (blogId) reviewData.blog = blogId;

        const newReview = new Review(reviewData);
        await newReview.save();

        res.status(201).json({ message: "Thành công!", review: newReview });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 1. Hàm Trả lời bình luận (Reply)
const replyReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { comment } = req.body;

        const review = await Review.findById(reviewId);
        if (!review) return res.status(404).json({ message: "Review not found" });

        // Thêm reply vào mảng replies
        review.replies.push({
            user: req.user.id,
            comment: comment,
        });

        await review.save();

        // Populate để trả về data đầy đủ (hiện tên/avatar người vừa reply)
        const updatedReview = await Review.findById(reviewId)
            .populate("user", "name avatar")
            .populate("replies.user", "name avatar"); // Populate người trả lời

        res.json(updatedReview);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Hàm Thả cảm xúc (Reaction) - Logic giống Facebook (Bấm lại để đổi hoặc hủy)
const reactReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { type } = req.body; // 'like', 'love', 'haha'...

        const review = await Review.findById(reviewId);
        if (!review) return res.status(404).json({ message: "Review not found" });

        // Kiểm tra xem user này đã thả cảm xúc chưa
        const existingReactionIndex = review.reactions.findIndex(
            (r) => r.user.toString() === req.user.id,
        );

        if (existingReactionIndex > -1) {
            // Nếu đã thả rồi
            if (review.reactions[existingReactionIndex].type === type) {
                // Nếu bấm y hệt cái cũ -> Hủy (Unlike)
                review.reactions.splice(existingReactionIndex, 1);
            } else {
                // Nếu bấm khác cái cũ -> Đổi cảm xúc (vd: Like -> Love)
                review.reactions[existingReactionIndex].type = type;
            }
        } else {
            // Nếu chưa thả -> Thêm mới
            review.reactions.push({ user: req.user.id, type });
        }

        await review.save();
        res.json(review); // Trả về review mới để cập nhật UI
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Lấy danh sách đánh giá của 1 cuốn sách
const getReviewsByTarget = async (req, res) => {
    try {
        const { bookId, blogId } = req.query; // Lấy từ query ?bookId=... hoặc ?blogId=...
        const query = {};
        if (bookId) query.book = bookId;
        if (blogId) query.blog = blogId;

        const reviews = await Review.find(query)
            .populate("user", "name avatar")
            .populate("replies.user", "name avatar")
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ message: "Bình luận không tồn tại" });
        }

        // Kiểm tra quyền: Chỉ người viết hoặc Admin mới được xóa
        if (review.user.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Bạn không có quyền xóa bình luận này" });
        }

        await Review.findByIdAndDelete(id);
        res.json({ message: "Đã xóa bình luận" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addReview, getReviewsByTarget, reactReview, replyReview, deleteReview };

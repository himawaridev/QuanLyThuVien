const mongoose = require("mongoose");

// Schema cho phản hồi (Reply)
const replySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

// Schema cho cảm xúc (Reaction)
const reactionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["like", "love", "haha", "wow", "sad", "angry"], required: true },
});

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book" }, // Bỏ required: true
    blog: { type: mongoose.Schema.Types.ObjectId, ref: "BlogPost" },
    rating: { type: Number, default: 0 },
    comment: { type: String, required: true },
    replies: [replySchema], // Mảng chứa các câu trả lời
    reactions: [reactionSchema], // Mảng chứa ai đã thả tim/like gì
    // -------------------------

    createdAt: { type: Date, default: Date.now },
});

// Mỗi user chỉ được đánh giá gốc 1 lần, nhưng có thể reply/react thoải mái
reviewSchema.index({ user: 1, book: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);

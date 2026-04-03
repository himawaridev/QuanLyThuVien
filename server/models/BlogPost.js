const mongoose = require("mongoose");

// Schema Reply (Trả lời)
const replySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    replyToUser: { type: String, default: "" },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdAt: { type: Date, default: Date.now },
});

// Schema Comment (Bình luận cấp 1)
const commentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    replies: [replySchema], // Chứa danh sách trả lời
    createdAt: { type: Date, default: Date.now },
});

const reactionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["like", "love", "haha", "wow", "sad", "angry"], default: "like" },
});

const blogPostSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        content: { type: String, required: true },
        // 👇 SỬA Ở ĐÂY: Đổi image string thành mảng images
        images: [{ type: String }],
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        tags: [String],
        views: { type: Number, default: 0 },
        comments: [commentSchema],
        reactions: [reactionSchema],
    },
    { timestamps: true },
);

module.exports = mongoose.model("BlogPost", blogPostSchema);

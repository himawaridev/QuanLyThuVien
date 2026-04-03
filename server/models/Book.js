const mongoose = require("mongoose");

// Schema cho từng bản sao (Embedded Document)
const copySchema = new mongoose.Schema({
    copyId: {
        type: String,
        required: true,
    },
    condition: {
        type: String,
        default: "good", // good, worn, damaged
    },
    status: {
        type: String,
        enum: ["available", "borrowed", "maintenance", "lost"],
        default: "available",
    },
    location: {
        type: String,
        default: "Kho",
    },
});

// Schema cho đầu sách (Root Document)
const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, default: "" },
    image: { type: String, default: "" },

    category: [String], // Dạng mảng để hỗ trợ nhiều thể loại
    publisher: String,
    publishedYear: { type: Number },
    pageCount: { type: Number },
    language: { type: String, default: "Tiếng Việt" },

    // Đã xóa trường description bị trùng, chỉ giữ lại 1
    description: { type: String },

    // Quản lý các bản sao của sách
    copies: [copySchema],
    linkedRepo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repo", // Phải khớp với tên model Repo bạn đã tạo
        default: null,
    },

    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Book", bookSchema);

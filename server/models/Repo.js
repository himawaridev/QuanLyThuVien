const mongoose = require("mongoose");

const repoSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    language: { type: String, required: true }, // VD: JavaScript, Python...
    fileUrl: { type: String, required: true }, // Đường dẫn file Zip
    stars: { type: Number, default: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Người upload
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Repo", repoSchema);

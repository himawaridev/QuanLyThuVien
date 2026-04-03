const mongoose = require("mongoose");

// Schema cho từng bài học nhỏ (Video)
const LessonSchema = new mongoose.Schema({
    title: { type: String, required: true }, // Tên bài học (VD: Bài 1: Cài đặt môi trường)
    videoUrl: { type: String, required: true }, // Link video (Youtube ID hoặc URL)
    duration: { type: String }, // Thời lượng (VD: "15:30")
    isFree: { type: Boolean, default: false }, // Cho phép học thử không?
    description: { type: String, default: "" },
});

const CourseSchema = new mongoose.Schema(
    {
        // 1. Thông tin cơ bản
        title: { type: String, required: true },
        instructor: { type: String, required: true }, // Giảng viên (Thay cho Author)
        description: { type: String },
        image: { type: String }, // Ảnh thumbnail khóa học
        category: { type: String }, // Danh mục (Web, Mobile, AI...)
        language: { type: String, default: "Tiếng Việt" },
        level: {
            type: String,
            enum: ["Cơ bản", "Trung bình", "Nâng cao"],
            default: "Cơ bản",
        },

        // 2. Giá cả & Kinh doanh (Quan trọng)
        price: { type: Number, default: 0 }, // Giá bán (0 = Miễn phí)
        oldPrice: { type: Number, default: 0 }, // Giá cũ (để gạch đi cho đẹp)
        isFeatured: { type: Boolean, default: false }, // Khóa học nổi bật

        // 3. Nội dung khóa học
        lessons: [LessonSchema], // Danh sách các bài học

        // 4. Liên kết Source Code (Tính năng cốt lõi của bạn)
        linkedRepo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Repo",
            default: null,
        },

        // 5. Danh sách học viên đã mua
        students: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
    },
    { timestamps: true },
);

module.exports = mongoose.model("Course", CourseSchema);

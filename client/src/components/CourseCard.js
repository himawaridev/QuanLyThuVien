"use client"; // 👈 QUAN TRỌNG: Thêm dòng này vì có dùng onError
import Link from "next/link";

export default function CourseCard({ course }) {
    // 👇 HÀM XỬ LÝ ĐƯỜNG DẪN ẢNH
    const getImageUrl = (imagePath) => {
        // 1. Nếu không có ảnh -> Trả về ảnh mặc định
        if (!imagePath) return "https://placehold.co/600x400?text=No+Image";

        // 2. Nếu là link online (https://...) -> Giữ nguyên
        if (imagePath.startsWith("http")) return imagePath;

        // 3. Nếu là link upload (/uploads/...) -> Thêm domain Backend
        // Đảm bảo đúng cổng 4000 của server bạn
        return `http://localhost:4000${imagePath}`;
    };

    return (
        <Link
            href={`/courses/${course._id}`}
            className="group flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300"
        >
            {/* 1. Ảnh Thumbnail */}
            <div className="relative aspect-video overflow-hidden">
                <img
                    src={getImageUrl(course.image)}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    // Xử lý khi ảnh bị lỗi thật sự (xóa file, sai đường dẫn...)
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/600x400?text=Error";
                    }}
                />

                {/* Badge Giá tiền */}
                <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 shadow-lg">
                    {course.price === 0 ? (
                        <span className="text-emerald-400">Miễn phí</span>
                    ) : (
                        <span>{course.price.toLocaleString()}đ</span>
                    )}
                </div>
            </div>

            {/* 2. Nội dung */}
            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-white line-clamp-2 group-hover:text-indigo-400 transition mb-2">
                    {course.title}
                </h3>

                {/* Giảng viên */}
                <div className="flex items-center gap-2 mb-4">
                    <img
                        src={`https://ui-avatars.com/api/?name=${course.instructor}&background=random&size=32`}
                        className="w-6 h-6 rounded-full"
                        alt={course.instructor}
                    />
                    <span className="text-xs text-slate-400 font-medium">{course.instructor}</span>
                </div>

                {/* Footer Card */}
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                            ▶️ {course.lessons?.length || 0} bài
                        </span>
                        <span className="flex items-center gap-1">
                            ⚡ {course.level || "Cơ bản"}
                        </span>
                    </div>

                    {/* Nút Xem ngay */}
                    <span className="text-indigo-500 text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
                        Chi tiết →
                    </span>
                </div>
            </div>
        </Link>
    );
}

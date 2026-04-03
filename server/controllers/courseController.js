const Course = require("../models/Course");
const User = require("../models/User");

// ================= 1. LẤY DANH SÁCH KHÓA HỌC (Catalog) =================
const getAllCourses = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const search = req.query.search || "";

        let query = {};
        if (search) {
            query = {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { instructor: { $regex: search, $options: "i" } },
                ],
            };
        }

        const skip = (page - 1) * limit;

        // Lấy danh sách khóa học
        const courses = await Course.find(query)
            .sort({ createdAt: -1 }) // Mới nhất lên đầu
            .skip(skip)
            .limit(limit)
            .select("-lessons.videoUrl") // 🔒 BẢO MẬT: Không trả về link video ở danh sách ngoài
            .lean();

        const total = await Course.countDocuments(query);

        res.json({
            courses,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalCourses: total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 2. LẤY CHI TIẾT KHÓA HỌC =================
const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        // Populate 'linkedRepo' để lấy thông tin Source Code
        const course = await Course.findById(id).populate("linkedRepo", "name language fileUrl");

        if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });

        // 👇 LOGIC KIỂM TRA SỞ HỮU
        // Kiểm tra xem User đang đăng nhập đã mua khóa này chưa?
        let isOwned = false;
        if (req.user) {
            // req.user lấy từ middleware auth
            isOwned = course.students.includes(req.user._id);
        }

        // Chuyển sang Object thuần để chỉnh sửa dữ liệu trả về
        const courseData = course.toObject();
        courseData.isOwned = isOwned; // Thêm cờ này để Frontend biết mà hiện nút "Vào học"

        // 🔒 BẢO MẬT VIDEO:
        // Nếu CHƯA mua -> Ẩn link video đi, chỉ hiện tên bài học
        if (!isOwned) {
            courseData.lessons = courseData.lessons.map((lesson) => {
                if (!lesson.isFree) {
                    return { ...lesson, videoUrl: null }; // Che link video
                }
                return lesson; // Bài học thử (Free) thì giữ nguyên
            });
        }

        res.json(courseData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 3. MUA KHÓA HỌC (ENROLL) - QUAN TRỌNG NHẤT =================
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user._id; // Lấy từ Token đăng nhập

        // 1. Tìm khóa học và User
        const course = await Course.findById(courseId);
        const user = await User.findById(userId);

        if (!course) return res.status(404).json({ message: "Khóa học không tồn tại" });

        // 2. Kiểm tra đã mua chưa?
        if (course.students.includes(userId)) {
            return res.status(400).json({ message: "Bạn đã sở hữu khóa học này rồi!" });
        }

        // 3. Kiểm tra tiền trong ví
        if (user.balance < course.price) {
            return res.status(400).json({
                message: `Số dư không đủ! Cần thêm ${(course.price - user.balance).toLocaleString()}đ`,
            });
        }

        // 4. THỰC HIỆN GIAO DỊCH
        // 4.1. Trừ tiền User
        user.balance -= course.price;

        // 4.2. Thêm User vào danh sách học viên của Course
        course.students.push(userId);

        // 4.3. Thêm Course vào danh sách khóa học của User
        user.courses.push(courseId);

        // 5. Lưu lại
        await user.save();
        await course.save();

        res.json({
            message: "Đăng ký thành công! Bạn có thể vào học ngay.",
            newBalance: user.balance,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 4. TẠO KHÓA HỌC (ADMIN) =================
const createCourse = async (req, res) => {
    try {
        // 1. Xử lý Ảnh:
        let imageUrl = "";

        if (req.file) {
            // Trường hợp 1: Upload file
            imageUrl = `/uploads/${req.file.filename}`;
        } else if (req.body.image) {
            // Trường hợp 2: Dán link
            // 👇 FIX QUAN TRỌNG: Nếu là mảng (gửi 2 lần), lấy cái đầu tiên. Nếu là chuỗi, giữ nguyên.
            if (Array.isArray(req.body.image)) {
                imageUrl = req.body.image[0];
            } else {
                imageUrl = req.body.image;
            }
        }

        // 2. Xử lý Bài học (Lessons)
        let parsedLessons = [];
        try {
            if (req.body.lessons) {
                // Kiểm tra nếu lessons cũng bị gửi dạng mảng chuỗi
                const rawLessons = Array.isArray(req.body.lessons)
                    ? req.body.lessons[0]
                    : req.body.lessons;
                parsedLessons = JSON.parse(rawLessons);
            }
        } catch (e) {
            return res.status(400).json({ message: "Dữ liệu bài học lỗi format JSON" });
        }

        const courseData = {
            ...req.body,
            image: imageUrl, // Đã được xử lý sạch sẽ
            lessons: parsedLessons,
        };

        const newCourse = new Course(courseData);
        await newCourse.save();
        res.status(201).json(newCourse);
    } catch (error) {
        console.error("Create Course Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// ================= 5. CẬP NHẬT KHÓA HỌC =================
const updateCourse = async (req, res) => {
    try {
        const updateData = { ...req.body };

        // 1. Xử lý Ảnh cập nhật
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        } else if (req.body.image) {
            // 👇 FIX TƯƠNG TỰ
            if (Array.isArray(req.body.image)) {
                updateData.image = req.body.image[0];
            } else {
                updateData.image = req.body.image;
            }
        }

        // 2. Xử lý Bài học cập nhật
        if (req.body.lessons) {
            try {
                const rawLessons = Array.isArray(req.body.lessons)
                    ? req.body.lessons[0]
                    : req.body.lessons;
                updateData.lessons = JSON.parse(rawLessons);
            } catch (e) {
                return res.status(400).json({ message: "Dữ liệu bài học lỗi format JSON" });
            }
        }

        const course = await Course.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!course) return res.status(404).json({ message: "Không tìm thấy" });
        res.json(course);
    } catch (error) {
        console.error("Update Course Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// ================= 6. XÓA KHÓA HỌC =================
const deleteCourse = async (req, res) => {
    try {
        await Course.findByIdAndDelete(req.params.id);
        res.json({ message: "Đã xóa khóa học" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllCourses,
    getCourseById,
    enrollCourse,
    createCourse,
    updateCourse,
    deleteCourse,
};

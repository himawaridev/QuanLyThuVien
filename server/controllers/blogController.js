const BlogPost = require("../models/BlogPost");

// 1. Tạo bài viết
const createPost = async (req, res) => {
    try {
        const { title, content, tags } = req.body;

        // Xử lý mảng ảnh từ req.files (số nhiều)
        let imageUrls = [];
        if (req.files && req.files.length > 0) {
            imageUrls = req.files.map((file) => file.path.replace("http://", "https://"));
        }

        const newPost = new BlogPost({
            title,
            content,
            images: imageUrls, // Lưu mảng ảnh
            author: req.user.id,
            tags: tags ? tags.split(",") : [],
        });

        await newPost.save();
        res.status(201).json(newPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Lấy tất cả bài viết
const getAllPosts = async (req, res) => {
    try {
        const posts = await BlogPost.find()
            .populate("author", "name avatar")
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Lấy chi tiết 1 bài viết (+ tăng view)
const getPostById = async (req, res) => {
    try {
        const post = await BlogPost.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true },
        )
            .populate("author", "name avatar") // Populate tác giả bài viết
            .populate("comments.user", "name avatar") // Populate người bình luận cấp 1
            // 👇 THÊM DÒNG NÀY ĐỂ FIX LỖI KHI RELOAD TRANG:
            .populate("comments.replies.user", "name avatar");

        if (!post) return res.status(404).json({ message: "Post not found" });
        res.json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. THẢ CẢM XÚC (Đã giữ nguyên logic của bạn)
const reactBlogPost = async (req, res) => {
    try {
        const { id } = req.params;
        const { type } = req.body;

        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        // 👇 FIX QUAN TRỌNG: Kiểm tra nếu chưa có mảng reactions thì tạo mới
        // (Để tránh lỗi với các bài viết cũ tạo trước khi sửa Model)
        if (!post.reactions) {
            post.reactions = [];
        }

        // Tìm xem user đã thả cảm xúc chưa
        const existingIndex = post.reactions.findIndex(
            (r) => r.user && r.user.toString() === req.user.id,
        );

        if (existingIndex > -1) {
            // Nếu đã thả rồi
            if (post.reactions[existingIndex].type === type) {
                // Bấm y hệt -> Hủy (Unlike)
                post.reactions.splice(existingIndex, 1);
            } else {
                // Bấm khác -> Đổi cảm xúc
                post.reactions[existingIndex].type = type;
            }
        } else {
            // Chưa thả -> Thêm mới
            post.reactions.push({ user: req.user.id, type });
        }

        await post.save();

        // Trả về danh sách reaction mới
        res.json(post.reactions);
    } catch (error) {
        console.error("Lỗi React:", error); // In lỗi ra terminal để dễ debug
        res.status(500).json({ message: error.message });
    }
};

// 5. THÊM BÌNH LUẬN
const addComment = async (req, res) => {
    try {
        const { content } = req.body;
        const { id } = req.params;
        if (!content) return res.status(400).json({ message: "Nội dung trống" });

        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        post.comments.unshift({
            user: req.user.id,
            content,
            createdAt: new Date(),
        });
        await post.save();

        // 👇 Populate đầy đủ
        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar")
            .populate("comments.replies.user", "name avatar");

        res.status(201).json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 6. Xóa bài viết
const deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await BlogPost.findById(id);

        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        if (post.author.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Bạn không có quyền xóa bài viết này" });
        }

        await BlogPost.findByIdAndDelete(id);
        res.json({ message: "Đã xóa bài viết thành công" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 7. XÓA BÌNH LUẬN (Chỉ chủ cmt hoặc Admin/Chủ bài viết mới được xóa)
const deleteComment = async (req, res) => {
    try {
        const { id, commentId } = req.params;
        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "Bình luận không tồn tại" });

        if (comment.user.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Không có quyền xóa" });
        }

        post.comments.pull(commentId);
        await post.save();

        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar")
            .populate("comments.replies.user", "name avatar");

        res.json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 8. LIKE BÌNH LUẬN
const likeComment = async (req, res) => {
    try {
        const { id, commentId } = req.params;
        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "Bình luận không tồn tại" });

        const userId = req.user.id;
        const index = comment.likes.indexOf(userId);

        if (index === -1) comment.likes.push(userId);
        else comment.likes.splice(index, 1);

        await post.save();

        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar")
            .populate("comments.replies.user", "name avatar"); // 👇 QUAN TRỌNG

        res.json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 9. REPLY BÌNH LUẬN
const replyComment = async (req, res) => {
    try {
        const { id, commentId } = req.params;
        const { content, replyToUser } = req.body;
        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "Bình luận không tồn tại" });

        comment.replies.push({
            user: req.user.id,
            content: content,
            replyToUser: replyToUser || "",
        });

        await post.save();

        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar")
            .populate("comments.replies.user", "name avatar"); // 👇 QUAN TRỌNG

        res.json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 👇 10. [THÊM MỚI] CẬP NHẬT BÀI VIẾT
const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, tags, keptImages } = req.body;

        const post = await BlogPost.findById(id);
        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        if (post.author.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Bạn không có quyền sửa bài viết này" });
        }

        // 1. Cập nhật thông tin cơ bản
        post.title = title || post.title;
        post.content = content || post.content;

        if (tags) {
            post.tags = tags.split(",").map((tag) => tag.trim());
        }

        // 2. Xử lý logic ẢNH [QUAN TRỌNG]
        // - Lấy danh sách ảnh cũ mà người dùng muốn GIỮ LẠI (keptImages)
        // - FormData gửi mảng lên có thể là string (nếu 1 ảnh) hoặc array (nếu nhiều ảnh)
        let finalImages = [];
        if (keptImages) {
            if (Array.isArray(keptImages)) {
                finalImages = keptImages;
            } else {
                finalImages = [keptImages];
            }
        } else {
            // Nếu không gửi keptImages tức là người dùng đã xóa hết ảnh cũ
            finalImages = [];
        }

        // - Thêm ảnh MỚI vừa upload (nếu có)
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map((file) => file.path.replace("http://", "https://"));
            finalImages = [...finalImages, ...newImages];
        }

        // - Gán lại vào post
        post.images = finalImages;

        await post.save();
        res.json(post);
    } catch (error) {
        console.error("Lỗi update bài:", error);
        res.status(500).json({ message: error.message });
    }
};

// 11. XÓA REPLY
const deleteReply = async (req, res) => {
    try {
        const { id, commentId, replyId } = req.params;
        const post = await BlogPost.findById(id);
        // ... (Logic kiểm tra tồn tại và quyền hạn giữ nguyên) ...

        const comment = post.comments.id(commentId);
        const reply = comment.replies.id(replyId);

        if (reply.user.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Không có quyền xóa" });
        }

        comment.replies.pull(replyId);
        await post.save();

        // 👇 Populate lại
        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar")
            .populate("comments.replies.user", "name avatar");

        res.json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 12. LIKE REPLY
const likeReply = async (req, res) => {
    try {
        const { id, commentId, replyId } = req.params;
        const post = await BlogPost.findById(id);

        if (!post) return res.status(404).json({ message: "Bài viết không tồn tại" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "Bình luận không tồn tại" });

        const reply = comment.replies.id(replyId);
        if (!reply) return res.status(404).json({ message: "Câu trả lời không tồn tại" });

        const userId = req.user.id;

        if (!reply.likes) reply.likes = [];
        const index = reply.likes.indexOf(userId);

        if (index === -1) {
            reply.likes.push(userId);
        } else {
            reply.likes.splice(index, 1);
        }

        await post.save();

        // 👇 FIX QUAN TRỌNG: Populate đầy đủ thông tin người dùng ở cả cấp cha và con
        const updatedPost = await BlogPost.findById(id)
            .populate("comments.user", "name avatar") // User của Comment gốc
            .populate("comments.replies.user", "name avatar"); // User của Reply

        res.json(updatedPost.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createPost,
    getAllPosts,
    getPostById,
    reactBlogPost,
    deletePost,
    deleteReply,
    likeReply,
    addComment,
    deleteComment,
    likeComment,
    replyComment,
    updatePost,
};

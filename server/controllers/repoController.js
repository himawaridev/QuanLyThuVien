// server/controllers/repoController.js
const Repo = require("../models/Repo");
const path = require("path");
const fs = require("fs");

// 1. Get All & Get One (Giữ nguyên như cũ)
exports.getAllRepos = async (req, res) => {
    try {
        const repos = await Repo.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate("owner", "name avatar");
        res.json(repos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Lấy chi tiết 1 repo
exports.getRepoById = async (req, res) => {
    try {
        const repo = await Repo.findById(req.params.id).populate("owner", "name avatar");
        if (!repo) return res.status(404).json({ message: "Không tìm thấy dự án" });
        res.json(repo);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Tạo mới (Giữ nguyên, chỉ đảm bảo logic lưu file)
exports.createRepo = async (req, res) => {
    try {
        const { name, description, language } = req.body;

        if (!req.file) return res.status(400).json({ message: "Vui lòng upload file Zip code!" });

        // Lưu ý: req.user._id hoặc req.user.id tùy vào middleware auth của bạn trả về gì
        const newRepo = new Repo({
            name,
            description,
            language,
            fileUrl: `/uploads/repos/${req.file.filename}`,
            owner: req.user._id || req.user.id,
        });

        await newRepo.save();
        res.status(201).json(newRepo);
    } catch (error) {
        res.status(500).json({ message: "Lỗi upload: " + error.message });
    }
};

// 3. CẬP NHẬT (Sửa tên, mô tả HOẶC Upload lại file)
exports.updateRepo = async (req, res) => {
    try {
        const { name, description, language } = req.body;
        const repo = await Repo.findById(req.params.id);

        if (!repo) return res.status(404).json({ message: "Không tìm thấy dự án" });

        // Check quyền: Chỉ chủ sở hữu mới được sửa
        if (repo.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: "Bạn không có quyền sửa dự án này" });
        }

        // Cập nhật thông tin văn bản
        repo.name = name || repo.name;
        repo.description = description || repo.description;
        repo.language = language || repo.language;

        // Nếu có upload file mới -> Xóa file cũ & Lưu file mới
        if (req.file) {
            // 1. Xóa file cũ
            const oldPath = path.join(__dirname, "..", repo.fileUrl);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

            // 2. Cập nhật đường dẫn mới
            repo.fileUrl = `/uploads/repos/${req.file.filename}`;
        }

        await repo.save();
        res.json(repo);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. XÓA DỰ ÁN
exports.deleteRepo = async (req, res) => {
    try {
        const repo = await Repo.findById(req.params.id);

        if (!repo) {
            return res.status(404).json({ message: "Không tìm thấy dự án" });
        }

        // 👇 LOGIC MỚI: Xử lý linh hoạt hơn
        if (repo.owner) {
            // TRƯỜNG HỢP 1: Dự án có chủ sở hữu đàng hoàng -> Check quyền
            const currentUserId = req.user._id ? req.user._id.toString() : req.user.id;
            const repoOwnerId = repo.owner.toString();

            // Nếu ID không khớp VÀ User không phải là Admin -> Chặn
            if (repoOwnerId !== currentUserId && req.user.role !== "admin") {
                return res.status(403).json({ message: "Bạn không có quyền xóa dự án này" });
            }
        } else {
            // TRƯỜNG HỢP 2: Dự án bị lỗi (Không có owner - Data rác)
            // -> Cho phép xóa luôn để dọn dẹp database
            console.log(`⚠️ Đang xóa dự án rác (không có owner): ${repo.name}`);
        }

        // --- Tiến hành xóa file và data ---

        // 1. Xóa file vật lý (nếu có)
        if (repo.fileUrl) {
            const filePath = path.join(__dirname, "..", repo.fileUrl);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                } catch (err) {
                    console.error("Lỗi xóa file vật lý:", err);
                }
            }
        }

        // 2. Xóa trong database
        await repo.deleteOne();

        res.json({ message: "Đã xóa dự án thành công" });
    } catch (error) {
        console.error("Lỗi deleteRepo:", error);
        res.status(500).json({ message: "Lỗi Server: " + error.message });
    }
};

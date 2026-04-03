const admin = (req, res, next) => {
    // req.user đã được tạo ra từ middleware auth trước đó
    if (req.user && req.user.role === "admin") {
        next(); // Là admin -> Cho qua
    } else {
        res.status(403).json({ message: "Access denied. Admins only." }); // Không phải -> Chặn
    }
};

// 👇 Export trực tiếp hàm
module.exports = admin;

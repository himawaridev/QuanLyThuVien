module.exports = function (req, res, next) {
    // req.user đã được middleware 'auth' giải mã từ token trước đó
    if (req.user && req.user.role === "admin") {
        next(); // Là admin, cho đi tiếp
    } else {
        res.status(403).json({ message: "Truy cập bị từ chối! Chỉ Admin mới được thực hiện." });
    }
};

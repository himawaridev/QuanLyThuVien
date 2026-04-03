// server/middleware/upload.js
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = "uploads/repos/";
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // Tên file = timestamp - tên gốc (thay khoảng trắng bằng dấu gạch ngang)
        cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "-"));
    },
});

const fileFilter = (req, file, cb) => {
    if (
        file.mimetype.includes("zip") ||
        file.mimetype.includes("x-rar") ||
        file.originalname.endsWith(".zip")
    ) {
        cb(null, true);
    } else {
        cb(new Error("Chỉ chấp nhận file .zip"), false);
    }
};

module.exports = multer({ storage: storage, fileFilter: fileFilter });

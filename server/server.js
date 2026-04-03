const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// IMPORT ROUTE
const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const loanRoutes = require("./routes/loanRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const blogRoutes = require("./routes/blogRoutes");
const userRoutes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const repoRoutes = require("./routes/repoRoutes");
const courseRoutes = require("./routes/courseRoutes");

const app = express();
app.use(
    "/uploads",
    (req, res, next) => {
        // Thêm header thủ công để đảm bảo trình duyệt không chặn
        res.header("Access-Control-Allow-Origin", "http://localhost:3000");
        res.header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
        res.header("Access-Control-Allow-Credentials", "true");
        next();
    },
    express.static(path.join(__dirname, "uploads")),
);
app.use(
    cors({
        origin: "http://localhost:3000", // Chỉ cho phép Frontend ở cổng 3000 gọi vào
        methods: ["GET", "POST", "PUT", "DELETE"], // Các method cho phép
        credentials: true, // Cho phép gửi cookie/token
    }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
// app.use("/uploads", express.static("uploads"));

// ĐĂNG KÝ ROUTE

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/users", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/repos", repoRoutes);
app.use("/api/courses", courseRoutes);

// CORS Configuration

// Kết nối MongoDB
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });
// console.log("[===]", process.env.MONGO_URI);
// Route test
app.get("/", (req, res) => {
    res.send("Library API is running");
});

// Khởi động server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

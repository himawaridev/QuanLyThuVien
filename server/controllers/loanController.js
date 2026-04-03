const Book = require("../models/Book");
const Loan = require("../models/Loan");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

/**
 * 1. MƯỢN SÁCH (USER)
 */
const borrowBook = async (req, res) => {
    try {
        const { bookId } = req.body;
        const userId = req.user.id;

        // 1. Tìm sách trong DB
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ message: "Sách không tồn tại" });
        }

        // 2. 👇 QUAN TRỌNG: Tìm bản sao (copy) nào đang "available"
        const availableCopy = book.copies.find((copy) => copy.status === "available");

        // 3. Nếu không còn bản nào -> Báo lỗi ngay
        if (!availableCopy) {
            return res.status(400).json({ message: "Sách này đã hết hàng, không thể mượn!" });
        }

        // 4. Kiểm tra xem người dùng có đang mượn cuốn này chưa (tránh spam)
        const existingLoan = await Loan.findOne({
            user: userId,
            book: bookId,
            status: { $in: ["borrowed", "overdue"] }, // Đang mượn hoặc quá hạn
        });

        if (existingLoan) {
            return res
                .status(400)
                .json({ message: "Bạn đang mượn cuốn này rồi, vui lòng trả trước khi mượn lại." });
        }

        // 5. Cập nhật trạng thái của bản sao sách thành "borrowed"
        // (Để người khác không mượn được bản này nữa)
        availableCopy.status = "borrowed";

        // 6. Tạo phiếu mượn
        const newLoan = new Loan({
            user: userId,
            book: bookId,
            copyId: availableCopy._id, // Lưu ID của bản sao cụ thể
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Hạn 14 ngày
        });

        // 7. Lưu cả 2 thay đổi (Sách và Phiếu mượn)
        await Promise.all([
            book.save(), // Lưu sách để cập nhật trạng thái copy
            newLoan.save(),
        ]);

        res.status(201).json({
            message: "Mượn sách thành công",
            loan: newLoan,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi Server khi mượn sách" });
    }
};

/**
 * 2. TRẢ SÁCH (Dùng chung cho cả Admin và User trả online)
 */
const returnBook = async (req, res) => {
    try {
        // ... (Giữ nguyên logic kiểm tra loanId, status cũ) ...
        const loanId = req.body.loanId || req.body.id;
        if (!loanId) return res.status(400).json({ message: "Thiếu ID phiếu mượn" });

        const loan = await Loan.findById(loanId);
        if (!loan) return res.status(404).json({ message: "Không tìm thấy phiếu" });
        if (loan.status === "returned") return res.status(400).json({ message: "Sách đã trả rồi" });

        // Cập nhật phiếu mượn
        loan.status = "returned";
        loan.returnDate = new Date();
        await loan.save();

        // Cộng lại kho sách
        const book = await Book.findById(loan.book);
        if (book) {
            book.copiesCount = (book.copiesCount || 0) + 1;
            await book.save();
        }

        // 👇 LOGIC DANH HIỆU (NEW) 👇
        // Tìm user thực hiện trả sách
        const userId = loan.user || req.user.id;
        const user = await User.findById(userId);

        if (user) {
            // 1. Tăng số sách đã đọc
            user.booksReadCount = (user.booksReadCount || 0) + 1;
            const count = user.booksReadCount;
            let newTitle = "";

            // 2. Kiểm tra các mốc để tặng danh hiệu
            // Mốc 1: Đọc 1 cuốn
            if (count >= 1 && !user.titles.includes("Người Khởi Đầu")) {
                newTitle = "Người Khởi Đầu";
                user.titles.push(newTitle);
            }
            // Mốc 2: Đọc 5 cuốn
            if (count >= 5 && !user.titles.includes("Mọt Sách Tập Sự")) {
                newTitle = "Mọt Sách Tập Sự";
                user.titles.push(newTitle);
            }
            // Mốc 3: Đọc 10 cuốn
            if (count >= 10 && !user.titles.includes("Chuyên Gia Đọc Sách")) {
                newTitle = "Chuyên Gia Đọc Sách";
                user.titles.push(newTitle);
            }
            // Mốc 4: Đọc 20 cuốn
            if (count >= 20 && !user.titles.includes("Thần Đồng Thư Viện")) {
                newTitle = "Thần Đồng Thư Viện";
                user.titles.push(newTitle);
            }
            // Mốc 5: Uy tín cao (100 điểm)
            if (user.reputation >= 100 && !user.titles.includes("Công Dân Gương Mẫu")) {
                user.titles.push("Công Dân Gương Mẫu");
            }

            await user.save();

            // Nếu có danh hiệu mới, báo cho Frontend biết
            if (newTitle) {
                return res.json({
                    message: `Trả sách thành công! Bạn nhận được danh hiệu: "${newTitle}" 🎉`,
                    loan,
                });
            }
        }

        res.json({ message: "Trả sách thành công!", loan });
    } catch (error) {
        console.error("Lỗi Return:", error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * 3. LẤY DANH SÁCH MƯỢN CỦA TÔI
 */
const getMyLoans = async (req, res) => {
    try {
        // 👇 [QUAN TRỌNG] Sửa 'borrower' thành 'user' cho khớp Model mới
        const loans = await Loan.find({ user: req.user.id })
            .populate("book", "title author image")
            .sort({ createdAt: -1 }); // Sắp xếp theo ngày tạo mới nhất

        res.json(loans);
    } catch (error) {
        console.error("Lỗi getMyLoans:", error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * 4. ADMIN: Lấy tất cả phiếu mượn
 */
const getAllLoans = async (req, res) => {
    try {
        const loans = await Loan.find()
            .populate("user", "name email")
            .populate("book", "title image")
            .sort({ createdAt: -1 });

        res.json(loans);
    } catch (error) {
        console.error("Lỗi getAllLoans:", error);
        res.status(500).json({ message: "Lỗi Server khi lấy danh sách mượn" });
    }
};

/**
 * 5. ADMIN: Gia hạn sách
 */
const extendLoan = async (req, res) => {
    try {
        const loan = await Loan.findById(req.params.id);
        if (!loan) return res.status(404).json({ message: "Không tìm thấy phiếu mượn" });

        if (loan.status === "returned")
            return res.status(400).json({ message: "Sách đã trả, không thể gia hạn" });

        // Cộng thêm 7 ngày vào hạn trả (dueDate)
        const currentDueDate = new Date(loan.dueDate);
        const newDueDate = new Date(currentDueDate.setDate(currentDueDate.getDate() + 7));

        loan.dueDate = newDueDate;
        await loan.save();

        res.json({ message: "Đã gia hạn thêm 7 ngày!", loan });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 6. ADMIN: Báo mất sách
 */
const reportLost = async (req, res) => {
    try {
        const loan = await Loan.findById(req.params.id).populate("book");
        if (!loan) return res.status(404).json({ message: "Không tìm thấy phiếu mượn" });

        loan.status = "lost";
        loan.returnDate = new Date(); // Kết thúc phiên mượn bằng ngày báo mất

        // (Logic phạt tiền có thể thêm ở đây nếu muốn)

        await loan.save();

        res.json({ message: "Đã xác nhận mất sách.", loan });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    borrowBook,
    returnBook,
    getMyLoans,
    getAllLoans,
    extendLoan,
    reportLost,
};

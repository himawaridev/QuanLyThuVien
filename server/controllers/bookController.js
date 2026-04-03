const Book = require("../models/Book");

// ================= 1. CREATE BOOK =================
// Thêm sách mới kèm theo số lượng bản sao (copies) và liên kết Repo
const createBook = async (req, res) => {
    try {
        console.log("👉 Dữ liệu tạo sách:", req.body.title);

        const {
            title,
            author,
            category,
            publisher,
            publishedYear,
            pageCount,
            description,
            image,
            language,
            location,
            copiesCount, // Nhận số lượng từ Frontend
            isbn,
            linkedRepo,
        } = req.body;

        // Tự động sinh danh sách các cuốn sách con (copies)
        const count = parseInt(copiesCount) || 1;
        const finalCopies = Array.from({ length: count }).map((_, i) => ({
            copyId: `BOOK-${Date.now()}-${Math.floor(Math.random() * 1000)}-${i}`,
            status: "available",
            location: location || "Kho",
        }));

        const newBook = new Book({
            title,
            author,
            category,
            publisher,
            publishedYear,
            pageCount,
            description,
            image,
            language: language || "Tiếng Việt",
            isbn: isbn || "",
            copies: finalCopies,
            // 👇 SỬA: Lưu luôn tổng số lượng vào DB để tiện truy vấn
            copiesCount: finalCopies.length,
            linkedRepo: linkedRepo || null,
        });

        await newBook.save();
        res.status(201).json({ message: "Thêm sách thành công!", book: newBook });
    } catch (error) {
        console.error("❌ Lỗi thêm sách:", error);
        if (error.code === 11000) {
            return res.status(400).json({ message: "Lỗi: Mã ISBN này đã tồn tại!" });
        }
        res.status(500).json({ message: error.message });
    }
};

// ================= 2. GET ALL BOOKS (SEARCH & PAGINATION) =================
const getAllBooks = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";

        // Logic tìm kiếm
        let query = {};
        if (search) {
            query = {
                $or: [
                    { title: { $regex: search, $options: "i" } },
                    { author: { $regex: search, $options: "i" } },
                    { isbn: { $regex: search, $options: "i" } },
                ],
            };
        }

        const skip = (page - 1) * limit;

        const books = await Book.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();

        const total = await Book.countDocuments(query);

        // 👇 SỬA QUAN TRỌNG: Tính toán lại số lượng tồn kho trước khi gửi về Frontend
        const booksWithAvailability = books.map((book) => {
            // Đếm số bản ghi trong mảng copies
            const totalCopies = book.copies ? book.copies.length : 0;
            // Đếm số bản có status 'available'
            const availableCount = book.copies
                ? book.copies.filter((c) => c.status === "available").length
                : 0;

            return {
                ...book,
                // Ghi đè hoặc thêm trường copiesCount dựa trên dữ liệu thực tế
                copiesCount: totalCopies,
                availableCount: availableCount,
            };
        });

        res.json({
            books: booksWithAvailability,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalBooks: total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 3. GET BOOK BY ID =================
const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id).populate(
            "linkedRepo",
            "name language fileUrl",
        );

        if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });

        const bookObj = book.toObject();
        // 👇 SỬA: Tính toán lại cho chi tiết sách cũng chính xác
        bookObj.copiesCount = book.copies ? book.copies.length : 0;
        bookObj.availableCount = book.copies
            ? book.copies.filter((c) => c.status === "available").length
            : 0;

        res.json(bookObj);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 4. UPDATE BOOK =================
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (updates.linkedRepo === "") {
            updates.linkedRepo = null;
        }

        const book = await Book.findByIdAndUpdate(id, updates, { new: true });

        if (!book) return res.status(404).json({ message: "Không tìm thấy sách để sửa" });

        res.json({ message: "Cập nhật thành công", book });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 5. DELETE BOOK =================
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;
        const book = await Book.findByIdAndDelete(id);

        if (!book) return res.status(404).json({ message: "Không tìm thấy sách để xóa" });

        res.json({ message: "Đã xóa sách khỏi hệ thống" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ================= 6. SEED BOOKS =================
const seedBooks = async (req, res) => {
    try {
        const booksData = req.body;
        if (!Array.isArray(booksData)) {
            return res.status(400).json({ message: "Dữ liệu phải là mảng []" });
        }

        let count = 0;
        const booksToInsert = [];

        for (const b of booksData) {
            const copiesCount = b.copiesCount || 1;
            const copies = Array.from({ length: copiesCount }).map((_, i) => ({
                copyId: `IMPORT-${Date.now()}-${Math.floor(Math.random() * 10000)}-${i}`,
                status: "available",
                location: b.location || "Kho Tổng",
            }));

            booksToInsert.push({
                ...b,
                copies,
                copiesCount: copiesCount, // Lưu số lượng
                linkedRepo: b.linkedRepo || null,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            count++;
        }

        if (booksToInsert.length > 0) {
            await Book.insertMany(booksToInsert);
        }

        res.json({ message: `Đã nhập thành công ${count} đầu sách!` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook,
    seedBooks,
};

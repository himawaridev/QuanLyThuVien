📚 LibManager - Hệ thống Quản lý Thư viện Thông minh
LibManager là một ứng dụng web quản lý thư viện hiện đại, tích hợp các tính năng "Gamification" (Trò chơi hóa) để tăng trải nghiệm người dùng như hệ thống Danh hiệu, Thành viên VIP, và Điểm uy tín.

✨ Tính năng nổi bật

1. Hệ thống Thành viên & Định danh
   Xác thực tập trung: Đăng ký, đăng nhập và bảo mật bằng JWT.

Tích Xanh (Verified): Tự động cấp cho người dùng đã xác thực email. Chỉ người có tích xanh mới được mượn sách.

Tích Vàng (VIP Member): Gói hội viên cao cấp (500.000đ) với các đặc quyền mượn sách ưu tiên và tăng điểm uy tín.

Danh hiệu (Titles): Mở khóa các danh hiệu độc quyền (Mọt sách tập sự, Chiến thần thư viện,...) dựa trên số lượng sách đã đọc.

2. Quản lý Mượn trả & Uy tín (Reputation)
   Điểm uy tín: Hệ thống tự động đánh giá người dùng.

Uy tín < 30: Hệ thống tự động chặn quyền mượn sách.

Uy tín >= 80: Hiển thị trạng thái tích cực, ưu tiên xử lý.

Quản lý phiếu mượn: Theo dõi ngày mượn, hạn trả và tự động tính toán số ngày quá hạn.

3. Dashboard dành cho Quản trị viên (Admin)
   Thống kê tổng quan: Theo dõi doanh thu, số lượng sách, và các giao dịch đang chờ xử lý.

Quản lý kho sách: Thêm, sửa, xóa sách với giao diện Modal hiện đại; theo dõi tình trạng tồn kho (Sẵn có/Sắp hết/Hết sách).

Trung tâm hành chính:

Duyệt hoặc Từ chối nạp tiền vào ví của người dùng.

Xác nhận trả sách và cập nhật lại kho.

Công cụ Tiện ích: Điều chỉnh điểm uy tín của bất kỳ thành viên nào (dùng để test hoặc xử phạt).

🛠 Công nghệ sử dụng
Frontend: Next.js, Tailwind CSS, Axios.

Backend: Node.js, Express.js.

Database: MongoDB với Mongoose.

State Management: React Context API & Hooks.

🚀 Cài đặt dự án

1. Yêu cầu hệ thống
   Node.js v18 trở lên.

MongoDB Atlas hoặc Local.

2. Cấu hình biến môi trường (.env)
   Tạo file .env trong thư mục server:

Đoạn mã
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key 3. Cài đặt Backend
Bash
cd server
npm install
npm run dev 4. Cài đặt Frontend
Bash
cd client
npm install
npm run dev
📸 Giao diện ứng dụng
🛠 Hướng dẫn Test (Dành cho Developer)
Test Chặn mượn sách:

Vào Admin Dashboard > Tab Tiện ích.

Nhập email User và set điểm uy tín xuống 20.

Đăng nhập tài khoản User đó và thử mượn sách -> Hệ thống sẽ báo lỗi.

Test Nâng cấp VIP:

Nạp tiền vào ví User (Admin duyệt).

Vào menu Hội viên và chọn Nâng cấp ngay.

Kiểm tra Tích vàng hiển thị cạnh tên ở Navbar và Profile.

Phát triển bởi: Team CBook 🚀

Liên hệ: dunght@fpt.edu.vn (Hoặc email của bạn)

const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
    // 1. Kiểm tra xem có cấu hình Email chưa
    // Nếu chưa có trong .env, ta sẽ chỉ in ra console để test (tránh lỗi crash)
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log("\n⚠️ CHƯA CẤU HÌNH EMAIL_USER/PASS TRONG .ENV");
        console.log("================ [EMAIL MOCK] ================");
        console.log(`📨 To: ${options.to}`);
        console.log(`🏷️ Subject: ${options.subject}`);
        console.log(`📝 Content: \n${options.text || options.html}`);
        console.log("==============================================\n");
        return; // Dừng lại, không gửi thật
    }

    try {
        // 2. Tạo transporter (Nếu đã có cấu hình)
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        // 3. Cấu hình email
        const mailOptions = {
            from: `"Thư Viện FPT" <${process.env.EMAIL_USER}>`,
            to: options.to, // Lấy từ object options
            subject: options.subject,
            // Controller của ta gửi nội dung HTML vào biến 'text', nên ta gán vào html
            html: options.text || options.html,
        };

        // 4. Gửi
        await transporter.sendMail(mailOptions);
        console.log("✅ Email sent successfully to " + options.to);
    } catch (error) {
        console.error("❌ Email send failed:", error);
        // Ném lỗi ra để Controller biết đường xử lý (nếu cần)
        throw new Error("Email could not be sent");
    }
};

module.exports = sendEmail;

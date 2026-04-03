"use client";
import { createContext, useContext, useState, useEffect } from "react";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // --- 1. HÀM CHECK/REFRESH USER ---
    const checkUserLoggedIn = async () => {
        try {
            // Lấy token từ Storage
            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

            if (!token) {
                setLoading(false);
                return;
            }

            // 👇 QUAN TRỌNG: Gắn token vào Header
            api.defaults.headers.common["x-auth-token"] = token;

            // Gọi API kiểm tra (Đảm bảo Backend có route này)
            // Thêm timestamp để tránh cache
            const { data } = await api.get(`/auth/me?t=${Date.now()}`);

            // console.log("✅ Đã khôi phục phiên đăng nhập:", data.email);
            setUser(data.user || data);
        } catch (error) {
            // 👇 XỬ LÝ LỖI 401 ÊM ĐẸP
            // Nếu lỗi là 401 (Token sai/hết hạn) hoặc 403 (Bị cấm)
            if (
                error.response &&
                (error.response.status === 401 || error.response.status === 403)
            ) {
                console.warn("⚠️ Token hết hạn hoặc không hợp lệ. Đang đăng xuất...");

                // Dọn dẹp rác ngay lập tức
                localStorage.removeItem("token");
                delete api.defaults.headers.common["x-auth-token"];
                setUser(null);

                // (Tùy chọn) Đẩy về trang login nếu cần thiết
                // router.push("/login");
            } else {
                console.error("Lỗi khác:", error);
            }
        } finally {
            setLoading(false);
        }
    };

    // --- 2. EFFECT: Chạy 1 lần khi load web ---
    useEffect(() => {
        checkUserLoggedIn();
    }, []);

    // --- 3. LOGIN ---
    const login = async (email, password) => {
        try {
            const { data } = await api.post("/auth/login", { email, password });

            // Lưu token
            localStorage.setItem("token", data.token);
            api.defaults.headers.common["x-auth-token"] = data.token;

            setUser(data.user);
            router.push("/");
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Đăng nhập thất bại",
            };
        }
    };

    // --- 4. LOGOUT ---
    const logout = () => {
        localStorage.removeItem("token");
        delete api.defaults.headers.common["x-auth-token"];
        setUser(null);
        router.push("/login");
    };

    // --- 5. REGISTER ---
    const register = async (userData) => {
        try {
            const { data } = await api.post("/auth/register", userData);
            localStorage.setItem("token", data.token);
            api.defaults.headers.common["x-auth-token"] = data.token;
            setUser(data.user);
            router.push("/");
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Đăng ký thất bại",
            };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                register,
                loading,
                refreshUser: checkUserLoggedIn,
            }}
        >
            {/* Giữ màn hình loading cho đến khi check xong token */}
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

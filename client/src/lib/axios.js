import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:4000/api", // URL Backend của bạn
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor: Tự động gắn Token vào mọi request nếu có
api.interceptors.request.use((config) => {
    // Chúng ta sẽ lưu token vào LocalStorage
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;

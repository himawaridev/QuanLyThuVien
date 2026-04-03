"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import CourseModal from "@/components/CourseModal";
import Button from "@/components/ui/Button"; // Import Button UI Kit
import toast from "react-hot-toast";

export default function CoursesPage() {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);

    const getImageUrl = (path) =>
        path?.startsWith("http") ? path : `http://localhost:4000${path}`;

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/courses?search=${search}`);
            setCourses(res.data.courses || res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => fetchCourses(), 500);
        return () => clearTimeout(timeout);
    }, [search]);

    const handleCreate = () => {
        setEditingCourse(null);
        setShowModal(true);
    };

    const handleEdit = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        const toastId = toast.loading("Đang tải dữ liệu...");
        try {
            const res = await api.get(`/courses/${id}`);
            setEditingCourse(res.data);
            setShowModal(true);
            toast.dismiss(toastId);
        } catch {
            toast.error("Lỗi tải thông tin", { id: toastId });
        }
    };

    const handleDelete = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm("Xóa khóa học này?")) return;
        try {
            await api.delete(`/courses/${id}`);
            toast.success("Đã xóa!");
            fetchCourses();
        } catch {
            toast.error("Lỗi xóa");
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 font-sans">
            <CourseModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSuccess={fetchCourses}
                initialData={editingCourse}
            />

            {/* HEADER */}
            <div className="bg-gradient-to-b from-indigo-900/20 to-slate-950 pt-16 pb-12 px-4 border-b border-slate-800">
                <div className="max-w-7xl mx-auto text-center relative">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
                        Khám Phá <span className="text-indigo-500">Tri Thức Mới</span>
                    </h1>
                    {user?.role === "admin" && (
                        <div className="absolute top-0 right-0 hidden md:block">
                            <Button
                                onClick={handleCreate}
                                className="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M12 4v16m8-8H4"
                                    ></path>
                                </svg>{" "}
                                Thêm Khóa Học
                            </Button>
                        </div>
                    )}
                    {/* Search Bar */}
                    <div className="relative max-w-lg mx-auto group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Tìm kiếm khóa học..."
                                className="w-full bg-slate-900 text-white pl-12 pr-4 py-4 rounded-xl border border-slate-700 focus:border-indigo-500 outline-none transition shadow-xl"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <svg
                                className="w-6 h-6 text-slate-500 absolute left-4 top-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                ></path>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* LIST */}
            <main className="max-w-7xl mx-auto px-4 mt-12">
                {loading ? (
                    <div className="text-center py-20 text-slate-500">Đang tải...</div>
                ) : courses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {courses.map((course) => (
                            <Link
                                href={`/courses/${course._id}`}
                                key={course._id}
                                className="group relative flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300"
                            >
                                {user?.role === "admin" && (
                                    <div className="absolute top-3 left-3 z-20 flex gap-2">
                                        <Button
                                            variant="secondary"
                                            onClick={(e) => handleEdit(e, course._id)}
                                            className="w-10 h-10 p-0 text-blue-400 hover:text-white hover:bg-blue-600 hover:border-blue-500 shadow-md"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                ></path>
                                            </svg>
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            onClick={(e) => handleDelete(e, course._id)}
                                            className="w-10 h-10 p-0 text-red-400 hover:text-white hover:bg-red-600 hover:border-red-500 shadow-md"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                ></path>
                                            </svg>
                                        </Button>
                                    </div>
                                )}
                                <div className="relative aspect-video overflow-hidden">
                                    <img
                                        src={getImageUrl(course.image)}
                                        alt={course.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                        onError={(e) =>
                                            (e.target.src =
                                                "https://placehold.co/600x400?text=Error")
                                        }
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60"></div>
                                    <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 shadow-lg">
                                        {course.price === 0 ? (
                                            <span className="text-emerald-400">Miễn phí</span>
                                        ) : (
                                            <span>{course.price.toLocaleString()}đ</span>
                                        )}
                                    </div>
                                </div>
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
                                        {course.title}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-6 h-6 rounded-full overflow-hidden border border-slate-700">
                                            <img
                                                src={`https://ui-avatars.com/api/?name=${course.instructor}&background=random&size=32`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">
                                            {course.instructor}
                                        </span>
                                    </div>
                                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800">
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <span>▶️ {course.lessons?.length || 0} bài</span>
                                            <span>⚡ {course.category || "Web"}</span>
                                        </div>
                                        <span className="text-indigo-500 text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
                                            Chi tiết →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800 text-slate-500">
                        <div className="text-6xl mb-4 opacity-50">🔍</div>
                        <h3 className="text-xl font-bold text-white mb-2">
                            Không tìm thấy khóa học nào
                        </h3>
                        <p>Thử tìm kiếm với từ khóa khác xem sao.</p>
                    </div>
                )}
            </main>
        </div>
    );
}

"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { Input, Textarea, Select } from "./ui/Input";

export default function CourseModal({ isOpen, onClose, onSuccess, initialData = null }) {
    const [activeTab, setActiveTab] = useState("info");
    const [loading, setLoading] = useState(false);

    // State quản lý form (gộp chung cho gọn)
    const [info, setInfo] = useState({
        title: "",
        instructor: "",
        price: 0,
        description: "",
        category: "Web Development",
        image: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [previewImage, setPreviewImage] = useState("");
    const [lessons, setLessons] = useState([]);

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setInfo({
                    title: initialData.title || "",
                    instructor: initialData.instructor || "",
                    price: initialData.price || 0,
                    description: initialData.description || "",
                    category: initialData.category || "Web Development",
                    image: initialData.image || "",
                });
                setPreviewImage(initialData.image || "");
                // Map dữ liệu cũ
                if (initialData.lessons?.length > 0) {
                    setLessons(
                        initialData.lessons.map((l) => ({
                            ...l,
                            videoUrl: l.videoUrl || l.video_url || "",
                        })),
                    );
                } else {
                    setLessons([]);
                }
            } else {
                setInfo({
                    title: "",
                    instructor: "",
                    price: 0,
                    description: "",
                    category: "Web Development",
                    image: "",
                });
                setPreviewImage("");
                setLessons([
                    {
                        title: "Bài 1: Giới thiệu",
                        videoUrl: "",
                        duration: "10:00",
                        isFree: true,
                        description: "",
                    },
                ]);
            }
            setActiveTab("info");
        }
    }, [isOpen, initialData]);

    const handleInfoChange = (e) => setInfo({ ...info, [e.target.name]: e.target.value });

    const handleLessonChange = (idx, field, value) => {
        const newLessons = [...lessons];
        newLessons[idx][field] = value;
        setLessons(newLessons);
    };

    const addLesson = () =>
        setLessons([
            ...lessons,
            {
                title: `Bài ${lessons.length + 1}: `,
                videoUrl: "",
                duration: "",
                isFree: false,
                description: "",
            },
        ]);
    const removeLesson = (idx) => setLessons(lessons.filter((_, i) => i !== idx));

    const handleSubmit = async () => {
        if (!info.title || !info.instructor) return toast.error("Vui lòng điền đủ thông tin!");
        setLoading(true);
        try {
            const formData = new FormData();
            Object.keys(info).forEach((key) => formData.append(key, info[key]));
            formData.append("lessons", JSON.stringify(lessons));
            if (imageFile) formData.append("image", imageFile);

            if (initialData) {
                await api.put(`/courses/${initialData._id}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                toast.success("Cập nhật thành công!");
            } else {
                await api.post("/courses", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                toast.success("Tạo mới thành công!");
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || "Có lỗi xảy ra");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData ? "✏️ Chỉnh sửa khóa học" : "🎓 Thêm khóa học mới"}
            maxWidth="max-w-4xl"
        >
            {/* TABS */}
            <div className="flex border-b border-slate-800 mb-6">
                <button
                    onClick={() => setActiveTab("info")}
                    className={`flex-1 py-3 font-bold text-sm transition ${activeTab === "info" ? "text-indigo-400 border-b-2 border-indigo-400" : "text-slate-400 hover:text-white"}`}
                >
                    1. Thông tin chung
                </button>
                <button
                    onClick={() => setActiveTab("curriculum")}
                    className={`flex-1 py-3 font-bold text-sm transition ${activeTab === "curriculum" ? "text-indigo-400 border-b-2 border-indigo-400" : "text-slate-400 hover:text-white"}`}
                >
                    2. Giáo trình & Video
                </button>
            </div>

            {/* TAB CONTENT */}
            {activeTab === "info" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-4">
                        <div className="aspect-video rounded-xl bg-slate-800 border-2 border-dashed border-slate-700 overflow-hidden relative flex items-center justify-center">
                            {previewImage || info.image ? (
                                <img
                                    src={previewImage || info.image}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-slate-500">🖼️ Ảnh bìa</span>
                            )}
                        </div>
                        <input
                            type="file"
                            onChange={(e) => {
                                const f = e.target.files[0];
                                if (f) {
                                    setImageFile(f);
                                    setPreviewImage(URL.createObjectURL(f));
                                }
                            }}
                            className="text-xs text-slate-400"
                        />
                        <Input
                            name="image"
                            value={info.image}
                            onChange={handleInfoChange}
                            placeholder="Hoặc nhập Link ảnh..."
                        />
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <Input
                            label="Tên khóa học"
                            name="title"
                            value={info.title}
                            onChange={handleInfoChange}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Giảng viên"
                                name="instructor"
                                value={info.instructor}
                                onChange={handleInfoChange}
                            />
                            <Input
                                label="Giá bán (VNĐ)"
                                type="number"
                                name="price"
                                value={info.price}
                                onChange={handleInfoChange}
                            />
                        </div>
                        <Select
                            label="Danh mục"
                            name="category"
                            value={info.category}
                            onChange={handleInfoChange}
                            options={["Web Development", "Mobile App", "Data Science", "DevOps"]}
                        />
                        <Textarea
                            label="Mô tả ngắn"
                            name="description"
                            rows={4}
                            value={info.description}
                            onChange={handleInfoChange}
                        />
                    </div>
                </div>
            )}

            {activeTab === "curriculum" && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h4 className="font-bold text-white">
                            Danh sách bài học ({lessons.length})
                        </h4>
                        <Button variant="secondary" onClick={addLesson} className="text-xs py-1">
                            + Thêm bài
                        </Button>
                    </div>
                    {lessons.map((l, i) => (
                        <div
                            key={i}
                            className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3"
                        >
                            <div className="flex gap-2">
                                <Input
                                    value={l.title}
                                    onChange={(e) => handleLessonChange(i, "title", e.target.value)}
                                    placeholder="Tên bài học"
                                    className="flex-1"
                                />
                                <div className="flex items-center gap-2 bg-slate-900 px-3 rounded border border-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={l.isFree}
                                        onChange={(e) =>
                                            handleLessonChange(i, "isFree", e.target.checked)
                                        }
                                    />
                                    <span className="text-xs font-bold text-slate-300">Free</span>
                                </div>
                                <Button
                                    variant="ghost"
                                    onClick={() => removeLesson(i)}
                                    className="text-red-400 hover:bg-red-500/10 px-2"
                                >
                                    🗑️
                                </Button>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <Input
                                    value={l.videoUrl}
                                    onChange={(e) =>
                                        handleLessonChange(i, "videoUrl", e.target.value)
                                    }
                                    placeholder="Video ID (Youtube)"
                                    className="col-span-2"
                                />
                                <Input
                                    value={l.duration}
                                    onChange={(e) =>
                                        handleLessonChange(i, "duration", e.target.value)
                                    }
                                    placeholder="Thời lượng"
                                />
                            </div>
                            <Textarea
                                value={l.description}
                                onChange={(e) =>
                                    handleLessonChange(i, "description", e.target.value)
                                }
                                placeholder="Hướng dẫn/Ghi chú cho bài học..."
                                rows={2}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* FOOTER ACTIONS */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-800">
                <Button variant="ghost" onClick={onClose}>
                    Hủy
                </Button>
                <Button onClick={handleSubmit} loading={loading}>
                    {loading ? "Đang lưu..." : "💾 Lưu thay đổi"}
                </Button>
            </div>
        </Modal>
    );
}

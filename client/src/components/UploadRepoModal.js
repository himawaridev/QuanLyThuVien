"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import JSZip from "jszip";

// Thêm prop initialData
export default function UploadRepoModal({ isOpen, onClose, onSuccess, initialData = null }) {
    const [formData, setFormData] = useState({ name: "", desc: "", lang: "JavaScript" });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadMode, setUploadMode] = useState("zip");
    const [processingFolder, setProcessingFolder] = useState(false);

    // Khi mở modal: Nếu có initialData (Sửa) thì điền vào form, không thì reset (Thêm mới)
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    name: initialData.name,
                    desc: initialData.description || "",
                    lang: initialData.language,
                });
            } else {
                setFormData({ name: "", desc: "", lang: "JavaScript" });
            }
            setFile(null); // File luôn reset vì không bắt buộc upload lại khi sửa
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleFolderSelect = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setProcessingFolder(true);
        const zip = new JSZip();
        let fileCount = 0;

        Array.from(files).forEach((file) => {
            if (
                !file.webkitRelativePath.includes("node_modules") &&
                !file.webkitRelativePath.includes(".git")
            ) {
                zip.file(file.webkitRelativePath, file);
                fileCount++;
            }
        });

        if (fileCount === 0) {
            toast.error("Thư mục rỗng hoặc chứa file bị loại bỏ!");
            setProcessingFolder(false);
            return;
        }

        try {
            const content = await zip.generateAsync({ type: "blob" });
            const zipFile = new File([content], "project-source.zip", { type: "application/zip" });
            setFile(zipFile);
            toast.success(`Đã nén ${fileCount} file!`);
        } catch (error) {
            console.error(error);
            toast.error("Lỗi nén folder");
        } finally {
            setProcessingFolder(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation: Nếu là Thêm mới thì bắt buộc có file. Nếu là Sửa thì file là tùy chọn.
        if (!initialData && !file) return toast.error("Vui lòng chọn file code!");

        setLoading(true);
        const data = new FormData();
        data.append("name", formData.name);
        data.append("description", formData.desc);
        data.append("language", formData.lang);
        if (file) {
            data.append("zipFile", file);
        }

        try {
            if (initialData) {
                // LOGIC SỬA (PUT)
                await api.put(`/repos/${initialData._id}`, data, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                toast.success("Cập nhật thành công!");
            } else {
                // LOGIC THÊM MỚI (POST)
                await api.post("/repos", data, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                toast.success("Đăng dự án thành công!");
            }

            onSuccess(); // Load lại list
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi xử lý");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700 w-full max-w-md shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
                >
                    ✕
                </button>

                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    {initialData ? "✏️ Cập nhật Dự án" : "📦 Chia sẻ Code Mới"}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs text-slate-400 mb-1 block">Tên dự án</label>
                        <input
                            className="w-full bg-slate-800 p-3 rounded-lg text-white border border-slate-700 focus:border-blue-500 transition"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 mb-1 block">Mô tả ngắn</label>
                        <textarea
                            className="w-full bg-slate-800 p-3 rounded-lg text-white border border-slate-700 focus:border-blue-500 transition"
                            rows={2}
                            value={formData.desc}
                            onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 mb-1 block">Ngôn ngữ</label>
                        <select
                            className="w-full bg-slate-800 p-3 rounded-lg text-white border border-slate-700"
                            value={formData.lang}
                            onChange={(e) => setFormData({ ...formData, lang: e.target.value })}
                        >
                            <option value="JavaScript">JavaScript</option>
                            <option value="TypeScript">TypeScript</option>
                            <option value="Python">Python</option>
                            <option value="Java">Java</option>
                            <option value="C#">C#</option>
                            <option value="PHP">PHP</option>
                            <option value="Go">Go</option>
                            <option value="HTML/CSS">HTML/CSS</option>
                        </select>
                    </div>

                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700">
                        {/* Nếu đang Sửa, hiện thông báo file là tùy chọn */}
                        {initialData && (
                            <p className="text-[10px] text-yellow-500 mb-2 font-medium">
                                * Chỉ tải file lên nếu bạn muốn thay thế code cũ.
                            </p>
                        )}
                        <div className="flex gap-2 mb-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadMode("zip");
                                    setFile(null);
                                }}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${uploadMode === "zip" ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"}`}
                            >
                                File Zip
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setUploadMode("folder");
                                    setFile(null);
                                }}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${uploadMode === "folder" ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"}`}
                            >
                                Folder
                            </button>
                        </div>

                        {uploadMode === "zip" ? (
                            <input
                                type="file"
                                accept=".zip,.rar,.7z"
                                onChange={(e) => setFile(e.target.files[0])}
                                className="w-full text-slate-400 text-xs file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                            />
                        ) : (
                            <input
                                type="file"
                                webkitdirectory=""
                                directory=""
                                multiple
                                onChange={handleFolderSelect}
                                className="w-full text-slate-400 text-xs file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                            />
                        )}
                        {uploadMode === "folder" && (
                            <p className="text-[10px] text-slate-500 mt-2 italic">
                                *Hệ thống tự động nén folder.
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || processingFolder}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 disabled:opacity-50 mt-2 transition shadow-lg shadow-blue-500/20"
                    >
                        {processingFolder
                            ? "Đang nén..."
                            : loading
                              ? "Đang xử lý..."
                              : initialData
                                ? "Lưu thay đổi"
                                : "Đăng dự án"}
                    </button>
                </form>
            </div>
        </div>
    );
}

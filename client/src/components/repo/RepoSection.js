"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

// Components
import Button from "@/components/ui/Button";
import UploadRepoModal from "@/components/UploadRepoModal";
import RepoCard from "@/components/repo/RepoCard";
import ConfirmModal from "@/components/ConfirmModal"; // ✅ Import Modal xác nhận

export default function RepoSection() {
    const { user } = useAuth();
    const [repos, setRepos] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingRepo, setEditingRepo] = useState(null);

    // Delete State (Mới)
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [repoToDelete, setRepoToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchRepos = async () => {
        try {
            const res = await api.get("/repos");
            setRepos(res.data);
        } catch (error) {
            console.error("Lỗi tải repo:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRepos();
    }, []);

    const handleCreate = () => {
        setEditingRepo(null);
        setShowModal(true);
    };

    const handleEdit = (e, repo) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setEditingRepo(repo);
        setShowModal(true);
    };

    // 1. Khi bấm nút Xóa -> Mở Modal (Thay vì confirm)
    const handleDeleteClick = (e, repoId) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setRepoToDelete(repoId);
        setShowDeleteModal(true);
    };

    // 2. Thực hiện Xóa (Gọi API)
    const executeDelete = async () => {
        if (!repoToDelete) return;
        setIsDeleting(true);
        try {
            await api.delete(`/repos/${repoToDelete}`);
            toast.success("Đã xóa dự án thành công!");

            // Cập nhật list ngay lập tức
            setRepos((prev) => prev.filter((r) => r._id !== repoToDelete));

            setShowDeleteModal(false);
            setRepoToDelete(null);
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi xóa dự án");
        } finally {
            setIsDeleting(false);
        }
    };

    const isOwner = (repo) => user?._id === repo.owner?._id || user?._id === repo.owner;

    return (
        <div id="repos" className="pt-10">
            {/* Modal Tạo/Sửa */}
            <UploadRepoModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSuccess={fetchRepos}
                initialData={editingRepo}
            />

            {/* Modal Xác nhận Xóa (Mới) */}
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={executeDelete}
                title="Xác nhận xóa dự án"
                message="Bạn có chắc chắn muốn xóa dự án này không? Hành động này không thể hoàn tác."
                isLoading={isDeleting}
                confirmText="Xóa ngay"
                confirmColor="danger"
            />

            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-white flex items-center gap-3">
                        <span className="text-blue-500 bg-blue-500/10 p-2 rounded-lg border border-blue-500/20">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="w-6 h-6"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </span>
                        Dự Án & Repo Code
                    </h2>
                    <p className="text-slate-400 mt-2 text-lg">
                        Các dự án mã nguồn mở tiêu biểu từ cộng đồng.
                    </p>
                </div>
                {user ? (
                    <Button
                        onClick={handleCreate}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20 font-bold flex items-center gap-2"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-5 h-5"
                        >
                            <path
                                fillRule="evenodd"
                                d="M11.47 2.47a.75.75 0 011.06 0l4.5 4.5a.75.75 0 01-1.06 1.06l-3.22-3.22V16.5a.75.75 0 01-1.5 0V4.81L8.03 8.03a.75.75 0 01-1.06-1.06l4.5-4.5zM3 15.75a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z"
                                clipRule="evenodd"
                            />
                        </svg>
                        Chia sẻ Code
                    </Button>
                ) : (
                    <Link
                        href="/login"
                        className="text-blue-400 font-bold hover:underline bg-blue-500/10 px-4 py-2 rounded-xl border border-blue-500/20 flex items-center gap-2"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="w-4 h-4"
                        >
                            <path
                                fillRule="evenodd"
                                d="M7.5 3.75A1.5 1.5 0 006 5.25v13.5a1.5 1.5 0 001.5 1.5h6a1.5 1.5 0 001.5-1.5V15a.75.75 0 011.5 0v3.75a3 3 0 01-3 3h-6a3 3 0 01-3-3V5.25a3 3 0 013-3h6a3 3 0 013 3V9A.75.75 0 0115 9V5.25a1.5 1.5 0 00-1.5-1.5h-6zm5.03 4.72a.75.75 0 010 1.06l-1.72 1.72h10.94a.75.75 0 010 1.5H10.81l1.72 1.72a.75.75 0 11-1.06 1.06l-3-3a.75.75 0 010-1.06l3-3a.75.75 0 011.06 0z"
                                clipRule="evenodd"
                            />
                        </svg>
                        Đăng nhập để chia sẻ
                    </Link>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
                    {repos.length > 0 ? (
                        repos.map((repo) => (
                            <RepoCard
                                key={repo._id}
                                repo={repo}
                                isOwner={isOwner(repo)}
                                onEdit={handleEdit}
                                onDelete={handleDeleteClick} // ✅ Gọi hàm mở Modal
                            />
                        ))
                    ) : (
                        <div className="col-span-2 text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800 text-slate-400">
                            <div className="flex justify-center mb-4 opacity-30">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="w-16 h-16"
                                >
                                    <path d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375z" />
                                    <path
                                        fillRule="evenodd"
                                        d="M3.087 9l.54 9.176A3 3 0 006.62 21h10.757a3 3 0 002.995-2.824L20.913 9H3.087zm6.163 3.75A.75.75 0 0110 12h4a.75.75 0 010 1.5h-4a.75.75 0 01-.75-.75z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-slate-300">Chưa có dự án nào</h3>
                            <p className="mt-2">Hãy là người đầu tiên chia sẻ mã nguồn!</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

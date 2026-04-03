"use client";
import { useState, useEffect, use } from "react";
import api from "@/lib/axios";
import JSZip from "jszip";
import Link from "next/link";
import mammoth from "mammoth";
import toast from "react-hot-toast";

// Import Components đã tách
import FileTree from "@/components/repo/FileTree";
import FileViewer from "@/components/repo/FileViewer";
import { buildFileTree } from "@/lib/file-utils";

export default function RepoCodeViewer({ params }) {
    const { id } = use(params);

    const [repo, setRepo] = useState(null);
    const [fileTreeData, setFileTreeData] = useState([]);
    const [zipFiles, setZipFiles] = useState({});

    // State hiển thị
    const [selectedFile, setSelectedFile] = useState(null);
    const [viewMode, setViewMode] = useState("code"); // code | docx | image
    const [content, setContent] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const SERVER_URL = "http://localhost:4000";

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Get Info
                const res = await api.get(`/repos/${id}`);
                setRepo(res.data);

                // 2. Prepare Zip URL (Fix CORS & Path)
                let rawPath = res.data.fileUrl;
                if (rawPath.startsWith("/")) rawPath = rawPath.substring(1);
                const zipUrl = `${SERVER_URL}/${rawPath}`;

                // 3. Fetch Zip
                const response = await fetch(zipUrl);
                if (!response.ok) throw new Error(`Lỗi tải file: ${response.status}`);
                const blob = await response.blob();

                // 4. Unzip
                const zip = await JSZip.loadAsync(blob);
                const paths = [];
                const filesMap = {};

                zip.forEach((relativePath, zipEntry) => {
                    if (!zipEntry.dir && !relativePath.startsWith("__MACOSX")) {
                        paths.push(relativePath);
                        filesMap[relativePath] = zipEntry;
                    }
                });

                if (paths.length === 0) throw new Error("File Zip rỗng hoặc lỗi định dạng.");

                setFileTreeData(buildFileTree(paths));
                setZipFiles(filesMap);

                // Open README or first file
                const defaultFile =
                    paths.find((p) => p.toLowerCase().includes("readme")) || paths[0];
                handleFileClick(defaultFile, filesMap[defaultFile]);
            } catch (err) {
                console.error("Repo Error:", err);
                setError(err.message || "Không thể tải dự án.");
                toast.error("Lỗi tải dữ liệu");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchData();
    }, [id]);

    const handleFileClick = async (path, entry = null) => {
        if (!entry) entry = zipFiles[path];
        setSelectedFile(path);

        try {
            if (path.endsWith(".docx")) {
                setViewMode("docx");
                const arrayBuffer = await entry.async("arraybuffer");
                const result = await mammoth.convertToHtml({ arrayBuffer });
                setContent(result.value);
            } else if (path.match(/\.(jpeg|jpg|png|gif|webp)$/i)) {
                setViewMode("image");
                const base64 = await entry.async("base64");
                const ext = path.split(".").pop().toLowerCase();
                const mime = ext === "jpg" ? "jpeg" : ext;
                setContent(`data:image/${mime};base64,${base64}`);
            } else {
                setViewMode("code");
                const text = await entry.async("string");
                setContent(text);
            }
        } catch (err) {
            setViewMode("code");
            setContent("// Lỗi: Không thể đọc định dạng file này.");
        }
    };

    if (loading)
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white pt-16">
                Đang tải dữ liệu...
            </div>
        );

    if (error)
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-red-400 gap-4 pt-16">
                <div className="text-4xl">⚠️</div>
                <h2 className="text-xl font-bold">{error}</h2>
                <Link
                    href="/"
                    className="px-6 py-2 bg-slate-800 rounded-xl hover:bg-slate-700 text-white transition"
                >
                    Quay lại trang chủ
                </Link>
            </div>
        );

    return (
        <div className="h-screen bg-slate-950 text-slate-200 flex flex-col font-sans overflow-hidden pt-16">
            {/* HEADER */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex justify-between items-center shadow-md z-10 shrink-0">
                <div className="flex items-center gap-4">
                    <Link
                        href="/"
                        className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-indigo-600 hover:border-indigo-500 hover:text-white transition-all group"
                        title="Quay lại"
                    >
                        <svg
                            className="w-5 h-5 group-hover:-translate-x-0.5 transition"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            ></path>
                        </svg>
                    </Link>

                    <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold uppercase text-lg">
                            {repo?.language?.charAt(0) || "C"}
                        </div>
                        <div>
                            <h1 className="font-bold text-white text-lg leading-tight flex items-center gap-2">
                                {repo?.name}
                                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 font-normal">
                                    v1.0
                                </span>
                            </h1>
                            <p className="text-xs text-slate-500">
                                by {repo?.owner?.name} •{" "}
                                <span className="text-indigo-400">{repo?.language}</span>
                            </p>
                        </div>
                    </div>
                </div>

                <a
                    href={`${SERVER_URL}${repo?.fileUrl}`}
                    download
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition shadow-lg shadow-indigo-500/20"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        ></path>
                    </svg>
                    Tải Source
                </a>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 flex overflow-hidden relative z-0">
                {/* Sidebar */}
                <div className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
                    <div className="p-3 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800/50 bg-slate-900/50 flex justify-between items-center">
                        <span>Explorer</span>
                        <span className="text-[10px] bg-slate-800 px-2 rounded text-slate-400">
                            {Object.keys(zipFiles).length} files
                        </span>
                    </div>
                    <FileTree
                        data={fileTreeData}
                        onSelect={(path) => handleFileClick(path)}
                        selectedPath={selectedFile}
                    />
                </div>

                {/* Viewer */}
                <div className="flex-1 bg-[#1e1e1e] flex flex-col relative min-w-0">
                    <div className="bg-[#1e1e1e] border-b border-[#333] px-4 py-2.5 flex items-center text-sm text-slate-300 shadow-sm shrink-0">
                        <span className="opacity-60 mr-2 text-lg">
                            {viewMode === "docx" ? "📘" : viewMode === "image" ? "🖼️" : "📄"}
                        </span>
                        <span className="font-mono text-slate-200">{selectedFile || "..."}</span>
                    </div>

                    <div className="flex-1 relative overflow-hidden">
                        <FileViewer
                            viewMode={viewMode}
                            content={content}
                            selectedFile={selectedFile}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

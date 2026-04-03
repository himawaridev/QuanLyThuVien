"use client";
import Editor from "@monaco-editor/react";
import { getLanguage } from "@/lib/file-utils";

export default function FileViewer({ viewMode, content, selectedFile }) {
    // 1. Màn hình chờ
    if (!selectedFile) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 bg-[#1e1e1e]">
                <div className="text-6xl mb-4 opacity-20">💻</div>
                <p>Chọn một file bên trái để xem nội dung</p>
            </div>
        );
    }

    // 2. Xem file Word (.docx)
    if (viewMode === "docx") {
        return (
            <div className="w-full h-full p-8 bg-slate-200 overflow-y-auto custom-scrollbar flex justify-center">
                <div
                    className="bg-white text-black p-10 shadow-2xl max-w-[800px] w-full min-h-screen prose prose-slate"
                    dangerouslySetInnerHTML={{ __html: content }}
                />
            </div>
        );
    }

    // 3. Xem Ảnh
    if (viewMode === "image") {
        return (
            <div className="w-full h-full flex items-center justify-center bg-[#1e1e1e] overflow-auto p-4">
                <img
                    src={content}
                    alt="Preview"
                    className="max-w-full max-h-full object-contain shadow-2xl border border-slate-700 bg-[url('https://www.transparenttextures.com/patterns/checkerboard-cross-hatch.png')]"
                />
            </div>
        );
    }

    // 4. Xem Code (Mặc định)
    return (
        <Editor
            height="100%"
            theme="vs-dark"
            path={selectedFile}
            language={getLanguage(selectedFile)}
            value={content}
            options={{
                readOnly: true,
                minimap: { enabled: true },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Consolas', monospace",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 16 },
                lineHeight: 24,
            }}
        />
    );
}

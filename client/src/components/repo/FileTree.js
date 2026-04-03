"use client";
import { useState } from "react";

// Component con đệ quy
const FileTreeNode = ({ node, level, onSelect, selectedPath }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Icon hiển thị
    const getIcon = () => {
        if (node.type === "folder") return isOpen ? "📂" : "📁";
        if (node.name.endsWith(".docx")) return "📘";
        if (node.name.match(/\.(jpg|png|jpeg|gif)$/i)) return "🖼️";
        return "📄";
    };

    const handleClick = (e) => {
        e.stopPropagation();
        if (node.type === "folder") {
            setIsOpen(!isOpen);
        } else {
            onSelect(node.path);
        }
    };

    const isSelected = node.path === selectedPath;

    return (
        <div className="select-none">
            <div
                onClick={handleClick}
                className={`flex items-center gap-2 py-1.5 px-3 cursor-pointer transition-colors text-sm whitespace-nowrap border-l-2 ${
                    isSelected
                        ? "bg-blue-900/30 text-blue-400 border-blue-500 font-medium"
                        : "text-slate-400 border-transparent hover:bg-slate-800/50 hover:text-slate-200"
                }`}
                style={{ paddingLeft: `${level * 16 + 12}px` }}
            >
                <span className="opacity-80 text-base">{getIcon()}</span>
                <span>{node.name}</span>
            </div>

            {node.type === "folder" && isOpen && (
                <div>
                    {node.children.map((child) => (
                        <FileTreeNode
                            key={child.name}
                            node={child}
                            level={level + 1}
                            onSelect={onSelect}
                            selectedPath={selectedPath}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// Component chính
export default function FileTree({ data, onSelect, selectedPath }) {
    if (!data || data.length === 0)
        return <div className="p-4 text-slate-500 text-sm text-center">Trống</div>;

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
            {data.map((node) => (
                <FileTreeNode
                    key={node.name}
                    node={node}
                    level={0}
                    onSelect={onSelect}
                    selectedPath={selectedPath}
                />
            ))}
        </div>
    );
}

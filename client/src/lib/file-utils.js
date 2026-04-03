export const buildFileTree = (paths) => {
    const root = [];
    paths.forEach((path) => {
        const parts = path.split("/");
        let currentLevel = root;
        parts.forEach((part, index) => {
            const isFile = index === parts.length - 1;
            let existingNode = currentLevel.find((node) => node.name === part);
            if (existingNode) {
                currentLevel = existingNode.children;
            } else {
                const newNode = {
                    name: part,
                    path: isFile ? path : null,
                    type: isFile ? "file" : "folder",
                    children: [],
                    isOpen: false, // Mặc định đóng folder
                };
                currentLevel.push(newNode);
                if (!isFile) currentLevel = newNode.children;
            }
        });
    });

    // Sắp xếp: Folder lên trên, File xuống dưới
    const sortNodes = (nodes) => {
        nodes.sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === "folder" ? -1 : 1;
        });
        nodes.forEach((node) => {
            if (node.children.length > 0) sortNodes(node.children);
        });
    };
    sortNodes(root);
    return root;
};

// Hàm đoán ngôn ngữ cho Monaco Editor dựa vào đuôi file
export const getLanguage = (fileName) => {
    if (!fileName) return "plaintext";
    const ext = fileName.split(".").pop().toLowerCase();
    const map = {
        js: "javascript",
        jsx: "javascript",
        ts: "typescript",
        tsx: "typescript",
        py: "python",
        java: "java",
        html: "html",
        css: "css",
        json: "json",
        md: "markdown",
        sql: "sql",
        go: "go",
        c: "c",
        cpp: "cpp",
        cs: "csharp",
    };
    return map[ext] || "plaintext";
};

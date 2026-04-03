"use client";
import Modal from "./ui/Modal";
import Button from "./ui/Button";

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    loading,
    confirmText = "Xác nhận",
    confirmColor = "warning",
}) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500/10 mb-6 border border-indigo-500/20">
                    <span className="text-3xl">⚠️</span>
                </div>
                <p className="text-slate-300 text-base leading-relaxed mb-8">{message}</p>
                <div className="flex gap-3 justify-end">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        disabled={loading}
                        className="flex-1"
                    >
                        Hủy bỏ
                    </Button>
                    <Button
                        variant={confirmColor}
                        onClick={onConfirm}
                        loading={loading}
                        className="flex-1"
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

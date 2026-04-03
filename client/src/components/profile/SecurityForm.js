"use client";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function SecurityForm({ passData, setPassData, onSubmit, isLoading }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6 max-w-lg">
            <Input
                type="password"
                label="Mật khẩu hiện tại"
                value={passData.oldPass}
                onChange={(e) => setPassData({ ...passData, oldPass: e.target.value })}
                required
            />
            <Input
                type="password"
                label="Mật khẩu mới"
                value={passData.newPass}
                onChange={(e) => setPassData({ ...passData, newPass: e.target.value })}
                required
            />
            <Input
                type="password"
                label="Nhập lại mật khẩu mới"
                value={passData.confirmPass}
                onChange={(e) => setPassData({ ...passData, confirmPass: e.target.value })}
                required
            />
            <div className="pt-4">
                <Button type="submit" loading={isLoading}>
                    Cập nhật mật khẩu
                </Button>
            </div>
        </form>
    );
}

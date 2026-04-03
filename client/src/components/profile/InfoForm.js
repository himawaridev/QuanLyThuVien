"use client";
import Button from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";

export default function InfoForm({ formData, setFormData, onSubmit, isLoading }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                    label="Họ và tên"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="md:col-span-2"
                />
                <Input
                    label="Nghề nghiệp"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                />
                <Input
                    label="Số điện thoại"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <Input
                    label="Địa chỉ"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="md:col-span-2"
                />
                <Textarea
                    label="Bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    className="md:col-span-2"
                />
            </div>
            <div className="flex justify-end pt-4">
                <Button type="submit" loading={isLoading}>
                    Lưu thay đổi
                </Button>
            </div>
        </form>
    );
}

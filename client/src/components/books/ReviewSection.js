"use client";
import { useState, useEffect } from "react";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import ReviewItem from "@/components/ReviewItem";
import Button from "@/components/ui/Button"; // Import UI Kit
import { Textarea } from "@/components/ui/Input"; // Import UI Kit

export default function ReviewSection({ bookId, user }) {
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loadingReviews, setLoadingReviews] = useState(true);

    const fetchReviews = async () => {
        try {
            const res = await api.get(`/reviews?bookId=${bookId}`);
            setReviews(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingReviews(false);
        }
    };

    useEffect(() => {
        if (bookId) fetchReviews();
    }, [bookId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return toast.error("Vui lòng đăng nhập!");
        try {
            await api.post("/reviews", { bookId, rating, comment });
            toast.success("Đánh giá thành công!");
            setComment("");
            fetchReviews();
        } catch (error) {
            toast.error("Lỗi gửi đánh giá");
        }
    };

    return (
        <div className="mt-12 bg-slate-800/50 p-6 md:p-8 rounded-3xl border border-slate-700/50">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
                ⭐ Đánh giá ({reviews.length})
            </h3>
            {user && (
                <form
                    onSubmit={handleSubmit}
                    className="mb-8 bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50"
                >
                    <div className="flex gap-4">
                        <Textarea
                            rows={3}
                            placeholder="Nhập đánh giá..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                            className="flex-1"
                        />
                        <Button type="submit" className="h-fit py-3">
                            Gửi
                        </Button>
                    </div>
                </form>
            )}
            <div className="space-y-4">
                {reviews.map((review) => (
                    <ReviewItem key={review._id} review={review} refreshReviews={fetchReviews} />
                ))}
            </div>
        </div>
    );
}

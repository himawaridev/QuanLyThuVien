"use client";
import CommentItem from "@/components/blog/CommentItem";

export default function CommentList({
    comments,
    user,
    onLike,
    onDelete,
    onReply,
    onLikeReply,
    onDeleteReply,
}) {
    if (!comments || comments.length === 0) return null;

    return (
        <div className="space-y-6">
            {comments.map((comment) => (
                <CommentItem
                    key={comment._id}
                    comment={comment}
                    user={user}
                    onLike={onLike}
                    onDelete={onDelete}
                    onReply={onReply}
                    onLikeReply={onLikeReply}
                    onDeleteReply={onDeleteReply}
                />
            ))}
        </div>
    );
}

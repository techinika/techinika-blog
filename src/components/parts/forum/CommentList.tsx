"use client";

import React from "react";
import { MessageCircle, User } from "lucide-react";
import { ForumComment } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";
import { CustomPagination } from "@/components/parts/miscelaneous/Pagination";

interface CommentListProps {
  comments: ForumComment[];
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  total,
  currentPage,
  pageSize,
  onPageChange,
}) => {
  if (comments.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="text-lg font-medium">No comments yet</p>
        <p className="text-sm">Be the first to share your thoughts!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="bg-gray-50 rounded-xl p-4 border border-gray-100"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900">
                    {comment.author_name}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(comment.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {total > pageSize && (
        <div className="mt-6">
          <CustomPagination
            totalItems={total}
            itemsPerPage={pageSize}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
};

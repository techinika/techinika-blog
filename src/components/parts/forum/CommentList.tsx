"use client";

import React from "react";
import { MessageCircle, User } from "lucide-react";
import { ForumComment } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";
import { CustomPagination } from "@/components/parts/miscelaneous/Pagination";
import { parseSafeDate } from "@/lib/utils";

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
      <div className="text-center py-10 text-slate-500">
        <MessageCircle className="w-10 h-10 mx-auto mb-2.5 text-slate-300" />
        <p className="text-base font-semibold text-slate-700">
          No comments yet
        </p>
        <p className="text-sm text-slate-500 mt-0.5">
          Be the first to share your thoughts below.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-4">
        {comments.map((comment) => {
          const createdDate = parseSafeDate(comment.created_at);

          return (
            <div
              key={comment.id}
              className="bg-slate-50/70 rounded-xl p-4 border border-slate-200/70"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-slate-900">
                      {comment.author_name || "Anonymous"}
                    </span>
                    {createdDate && (
                      <span className="text-xs text-slate-500">
                        · {formatDistanceToNow(createdDate, { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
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

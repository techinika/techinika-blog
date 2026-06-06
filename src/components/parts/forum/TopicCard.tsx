"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, Lightbulb, AlertCircle } from "lucide-react";
import { ForumTopic } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";

interface TopicCardProps {
  topic: ForumTopic;
}

export const TopicCard: React.FC<TopicCardProps> = ({ topic }) => {
  const isProblem = topic.type === "problem";
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <Link
      href={`/solutions-forum/${topic.slug || topic.id}`}
      className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-primary/20 overflow-hidden group"
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div
            className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              isProblem
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {isProblem ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <Lightbulb className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isProblem ? "text-red-500" : "text-green-500"
                }`}
              >
                {isProblem ? "Problem" : "Solution"}
              </span>
              <span className="text-xs text-gray-400">
                {mounted
                  ? formatDistanceToNow(new Date(topic.created_at), {
                      addSuffix: true,
                    })
                  : ""}
              </span>
            </div>
            <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-2">
              {topic.title}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {topic.description}
            </p>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
              <span className="text-xs text-gray-400 truncate">
                by {topic.author_name}
              </span>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{topic.comment_count ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

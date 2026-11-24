"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, Lightbulb, AlertCircle, User } from "lucide-react";
import { ForumTopic } from "@/types/forum";
import { formatDistanceToNow } from "date-fns";
import { parseSafeDate } from "@/lib/utils";

interface TopicCardProps {
  topic: ForumTopic;
}

const subscribeNoop = () => () => {};

export const TopicCard: React.FC<TopicCardProps> = ({ topic }) => {
  const isProblem = topic.type === "problem";
  const mounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const createdDate = parseSafeDate(topic.created_at);

  return (
    <article className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3">
          <div
            className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${
              isProblem
                ? "bg-red-50 text-red-600 border border-red-100"
                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
            }`}
          >
            {isProblem ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <Lightbulb className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-xs font-semibold uppercase tracking-[0.12em] ${
                  isProblem ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {isProblem ? "Problem" : "Solution"}
              </span>
              {mounted && createdDate && (
                <span className="text-xs text-slate-500">
                  · {formatDistanceToNow(createdDate, { addSuffix: true })}
                </span>
              )}
            </div>

            <h3 className="font-bold text-base text-slate-950 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              <Link
                href={`/solutions-forum/${topic.slug || topic.id}`}
                className="after:absolute after:inset-0 focus:outline-none"
              >
                {topic.title}
              </Link>
            </h3>
          </div>
        </div>

        <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
          {topic.description}
        </p>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
        <span className="inline-flex items-center gap-1.5 truncate">
          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{topic.author_name || "Anonymous"}</span>
        </span>
        <div className="flex items-center gap-1 shrink-0 text-slate-600">
          <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
          <span className="tabular-nums">{topic.comment_count ?? 0}</span>
        </div>
      </div>
    </article>
  );
};

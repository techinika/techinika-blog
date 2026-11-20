"use client";

import React from "react";
import { MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function JoinConversation({
  onJoin = "#discussion",
}: {
  onJoin?: string;
}) {
  return (
    <div className="my-10 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Community Discussion
        </p>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 leading-tight">
          Join the conversation
        </h3>
        <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
          Share your thoughts, ask questions, and connect with fellow readers.
        </p>
      </div>

      <Link
        href={onJoin}
        className="inline-flex items-center gap-2.5 px-6 py-3 bg-primary hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors shrink-0"
      >
        <MessageCircle className="w-4 h-4" />
        <span>View Comments</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

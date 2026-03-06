"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle, ArrowRight, MessageCircleCode } from "lucide-react";
import Link from "next/link";

export default function JoinConversation({
  commentCount = 12,
  onJoin,
}: {
  commentCount: number;
  onJoin: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 2000);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const activeUsers = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
  ];

  return (
    <div className="my-12 p-8 rounded-3xl bg-gradient-to-br from-blue-50 via-white to-blue-50 border border-blue-100 shadow-sm overflow-hidden relative group">
      {/* Decorative Background Element */}
      <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary rounded-full blur-3xl group-hover:bg-primary transition-colors duration-500" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-primary text-xs font-bold uppercase tracking-wider">
            <MessageCircleCode size={14} className={pulse ? "animate-spin" : ""} />
            Community Discussion
          </div>

          <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
            Don't let the story end here.
          </h3>

          <p className="text-gray-600 max-w-md">
            Join {commentCount}+ others discussing this topic. Share your
            thoughts, ask questions, and connect with the community.
          </p>

          {/* Social Proof Avatars */}
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="flex -space-x-3">
              {activeUsers.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt="User"
                  className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                />
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-white bg-primary flex items-center justify-center text-[10px] text-white font-bold shadow-sm">
                +{commentCount}
              </div>
            </div>
            <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Active Now
            </span>
          </div>
        </div>

        <Link
          href={onJoin}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`
            relative group flex items-center gap-3 px-8 py-4 
            bg-primary hover:bg-primary 
            text-white font-bold rounded-2xl
            shadow-[0_10px_20px_-10px_rgba(79,70,229,0.4)]
            hover:shadow-[0_20px_25px_-5px_rgba(79,70,229,0.4)]
            transform transition-all duration-300 hover:-translate-y-1 active:scale-95
          `}
        >
          <MessageCircle
            className={`${isHovered ? "rotate-12" : ""} transition-transform duration-300`}
          />
          <span className="text-lg">Join the Conversation</span>
          <ArrowRight
            className={`
            transition-all duration-300 
            ${isHovered ? "translate-x-2" : "translate-x-0"}
          `}
          />

          {/* Subtle Glow Effect */}
          <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>
    </div>
  );
}

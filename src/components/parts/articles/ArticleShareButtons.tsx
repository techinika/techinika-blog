"use client";

import React, { useState } from "react";
import {
  X,
  Facebook,
  Linkedin,
  Twitter,
  MessageCircle,
  Send,
  Pin,
  MessagesSquare,
} from "lucide-react";

interface ArticleShareButtonsProps {
  title: string;
}

type Platform =
  | "twitter"
  | "facebook"
  | "linkedin"
  | "whatsapp"
  | "pinterest"
  | "telegram"
  | "reddit";

const buildShareUrl = (platform: Platform, url: string, title: string) => {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  switch (platform) {
    case "twitter":
      return `https://twitter.com/intent/tweet?url=${u}&text=${t}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    case "whatsapp":
      return `https://wa.me/?text=${t}%20${u}`;
    case "pinterest":
      return `https://pinterest.com/pin/create/button/?url=${u}&description=${t}`;
    case "telegram":
      return `https://t.me/share/url?url=${u}&text=${t}`;
    case "reddit":
      return `https://www.reddit.com/submit?url=${u}&title=${t}`;
  }
};

const PLATFORMS: { key: Platform; label: string; Icon: React.ElementType }[] = [
  { key: "twitter", label: "Share on X", Icon: Twitter },
  { key: "facebook", label: "Share on Facebook", Icon: Facebook },
  { key: "linkedin", label: "Share on LinkedIn", Icon: Linkedin },
  { key: "whatsapp", label: "Share on WhatsApp", Icon: MessageCircle },
  { key: "pinterest", label: "Share on Pinterest", Icon: Pin },
  { key: "telegram", label: "Share on Telegram", Icon: Send },
  { key: "reddit", label: "Share on Reddit", Icon: MessagesSquare },
];

export default function ArticleShareButtons({
  title,
}: ArticleShareButtonsProps) {
  const [dismissed, setDismissed] = useState(false);

  const handleShare = (platform: Platform) => {
    const url = buildShareUrl(platform, window.location.href, title);
    window.open(url, "_blank", "noopener,noreferrer,width=600,height=540");
  };

  if (dismissed) return null;

  return (
    <div className="fixed left-2 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-2 rounded-full border border-gray-200 bg-white/90 p-2 shadow-md backdrop-blur lg:static lg:translate-y-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:border-t lg:pt-4">
      <span className="mb-1 hidden text-sm text-gray-500 lg:block">
        Share this article
      </span>
      <button
        aria-label="Dismiss share buttons"
        onClick={() => setDismissed(true)}
        className="absolute -right-2 -top-2 rounded-full border border-gray-200 bg-white p-1 text-gray-400 shadow-sm hover:text-gray-700 lg:hidden"
      >
        <X className="h-3 w-3" />
      </button>
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap">
        {PLATFORMS.map(({ key, label, Icon }) => (
          <button
            key={key}
            aria-label={label}
            title={label}
            onClick={() => handleShare(key)}
            className="rounded-full border border-gray-200 bg-white p-2 text-gray-500 shadow-sm transition hover:border-primary hover:text-primary"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Check, Copy, Facebook, Linkedin, Twitter } from "lucide-react";

interface ArticleShareButtonsProps {
  title: string;
}

export default function ArticleShareButtons({
  title,
}: ArticleShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = (platform: "twitter" | "facebook" | "linkedin") => {
    const shareUrl = window.location.href;
    const shareTitle = title;

    let url = "";
    switch (platform) {
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          shareUrl,
        )}&text=${encodeURIComponent(shareTitle)}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl,
        )}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
          shareUrl,
        )}&title=${encodeURIComponent(shareTitle)}`;
        break;
    }

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 block mb-3">
        Share this story
      </span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleShare("twitter")}
          aria-label="Share on X (Twitter)"
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors"
        >
          <Twitter className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleShare("facebook")}
          aria-label="Share on Facebook"
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors"
        >
          <Facebook className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleShare("linkedin")}
          aria-label="Share on LinkedIn"
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary transition-colors"
        >
          <Linkedin className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy article link"
          className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

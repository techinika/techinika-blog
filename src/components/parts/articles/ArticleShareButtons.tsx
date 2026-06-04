"use client";

import React from "react";
import { Facebook, Linkedin, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ArticleShareButtonsProps {
  title: string;
}

export default function ArticleShareButtons({
  title,
}: ArticleShareButtonsProps) {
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

  return (
    <div className="pt-4 border-t">
      <span className="text-sm text-gray-500 block mb-2">
        Share this article
      </span>
      <div className="flex space-x-2">
        <Button
          className="p-2 border rounded"
          onClick={() => handleShare("twitter")}
        >
          <Twitter className="h-4 w-4" />
        </Button>
        <Button
          className="p-2 border rounded"
          onClick={() => handleShare("facebook")}
        >
          <Facebook className="h-4 w-4" />
        </Button>
        <Button
          className="p-2 border rounded hover:text-gray-900"
          onClick={() => handleShare("linkedin")}
        >
          <Linkedin className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

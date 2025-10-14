"use client";

import { useTranslations } from "next-intl";
import React from "react";

export default function Loading() {
  const t = useTranslations("Loading");

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900">
      <div className="text-6xl animate-pulse-fast">
        <span role="img" aria-label="laptop" className="mx-2">
          💻
        </span>
        <span
          role="img"
          aria-label="robot"
          className="mx-2 animate-bounce-slow"
        >
          🤖
        </span>
        <span role="img" aria-label="rocket" className="mx-2">
          🚀
        </span>
      </div>
      <div className="mt-6 text-xl font-semibold text-gray-700">
        {t("Loading content...")}
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lightbulb, CalendarDays } from "lucide-react";
import { getQuickBytes } from "@/supabase/crud/GET";
import { QuickByte } from "@/types/article";
import { Badge } from "../ui/badge";
import { useTranslations } from "next-intl";

export function QuickBytesCard() {
  const [quickByte, setQuickByte] = useState<QuickByte | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("Bytes");

  useEffect(() => {
    const fetchQuickByte = async () => {
      try {
        const data = await getQuickBytes();
        setQuickByte(data && data.length > 0 ? data[0] : null);
      } catch (err) {
        console.error("Failed to fetch quick byte:", err);
        setError(t("Failed to load quick byte data."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuickByte();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-gray-100 p-6 rounded-lg shadow-inner animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      </div>
    );
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  if (!quickByte) {
    return (
      <div className="bg-gray-100 p-6 rounded-lg shadow-inner flex flex-col items-center text-center">
        <div className="p-4 bg-gray-200 rounded-full mb-4">
          <CalendarDays className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-bold mb-1">{t("Nothing new today!")}</h3>
        <p className="text-sm text-gray-600">
          {t("Check back tomorrow for the next quick byte.")}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 p-6 rounded-lg shadow-inner hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
          <h3 className="text-lg font-bold">{quickByte.title}</h3>
        </div>
        <Badge className="bg-blue-600">{t("Quick Byte")}</Badge>
      </div>
      <p className="text-sm text-gray-600 mb-4">{quickByte.content}</p>
      {quickByte.link && (
        <Link
          href={quickByte.link}
          className="text-primary hover:underline text-sm font-semibold"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("Learn More")} &rarr;
        </Link>
      )}
    </div>
  );
}

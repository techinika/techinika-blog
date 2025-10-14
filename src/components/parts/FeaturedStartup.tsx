"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { Separator } from "../ui/separator";
import { getFeaturedStartups } from "@/supabase/crud/GET";
import { FeaturedStartup } from "@/types/article";
import { Badge } from "../ui/badge";
import { useTranslations } from "next-intl";

export function FeaturedStartupBlock() {
  const [startup, setStartup] = useState<FeaturedStartup | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("Bytes");

  useEffect(() => {
    const fetchStartup = async () => {
      try {
        const data = await getFeaturedStartups();
        if (data && data.length > 0) {
          setStartup(data[0]);
        } else {
          setStartup(null);
        }
      } catch (err) {
        console.error("Failed to fetch featured startup:", err);
        setError(t("Failed to load featured startup data."));
      } finally {
        setIsLoading(false);
      }
    };
    fetchStartup();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
        <Separator className="my-4" />
        <div className="flex gap-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg text-red-500">
        <h3 className="text-xl font-bold mb-2">{t("Featured Startup")}</h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center text-center">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <Award className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-bold mb-1">
          {t("No Startup Featured Today")}
        </h3>
        <p className="text-sm text-gray-600">
          {t("Check back soon to see which startup we are highlighting next!")}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center  space-x-2 mb-2">
        <h3 className="text-xl font-bold">{startup.name}</h3>
        <Badge className="bg-blue-600">{t("Featured Startup")}</Badge>
      </div>
      <p className="text-gray-600 mb-4 text-sm">{startup.description}</p>
      <Separator className="my-4" />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
        {startup.learn_more_links?.map((link, index) => (
          <Link
            key={index}
            href={link}
            className="flex items-center text-primary hover:underline transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ArrowUpRight className="h-3 w-3 mr-1" />
            {t("Learn More")}
          </Link>
        ))}
      </div>
    </div>
  );
}

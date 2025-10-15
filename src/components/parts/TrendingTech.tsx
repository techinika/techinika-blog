"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";

import { getTrendingTechnologies } from "@/supabase/crud/GET";
import { LearnMoreLink, TrendingTechnology } from "@/types/article";
import { useTranslations } from "next-intl";
import { Button } from "../ui/button";

export function TrendingTech() {
  const [trendingTechnologies, setTrendingTechnologies] = useState<
    TrendingTechnology[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("Bytes");

  useEffect(() => {
    const fetchTrendingTech = async () => {
      try {
        const data = await getTrendingTechnologies();
        setTrendingTechnologies(data);
      } catch (err) {
        console.error("Failed to fetch trending technologies:", err);
        setError(t("Failed to load trending technologies."));
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrendingTech();
  }, []);

  if (isLoading) {
    return (
      <div className="my-12">
        <h2 className="text-2xl font-bold mb-6">{t("Top Rated Technology")}</h2>
        <div className="grid md:grid-cols-3 gap-6 animate-pulse">
          <div className="border rounded-lg p-6 shadow-md h-40 bg-gray-100"></div>
          <div className="border rounded-lg p-6 shadow-md h-40 bg-gray-100"></div>
          <div className="border rounded-lg p-6 shadow-md h-40 bg-gray-100"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-12 p-6 text-red-500 text-center">
        <h2 className="text-2xl font-bold mb-2">{t("Top Rated Technology")}</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (trendingTechnologies.length === 0) {
    return (
      <div className="my-12 text-center bg-gray-50 rounded-xl p-8 shadow-inner">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-gray-100 rounded-full">
            <TrendingUp className="h-10 w-10 text-gray-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-2">
          {t("No Top Rated Tech Today")}
        </h2>
        <p className="text-gray-600">
          {t(`Check back later to see what's new in the tech world`)}.
        </p>
      </div>
    );
  }

  return (
    <div className="my-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Top Rated Technology</h2>
        <Link href="/technology">
          <Button>View More</Button>
        </Link>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {trendingTechnologies.slice(0, 6).map((tech) => (
          <div
            key={tech.name}
            className="border rounded-lg p-6 shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col"
          >
            <h3 className="text-lg font-semibold mb-2">{tech.name}</h3>
            <p className="text-sm text-gray-600 mb-4 flex-grow">
              {tech.description}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium mt-auto pt-4 border-t">
              <Link
                key={tech?.id}
                href={`/technology/${tech?.slug}`}
                className="flex items-center text-primary hover:underline transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ArrowUpRight className="h-3 w-3 mr-1" />
                Review
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

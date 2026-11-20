"use client";

import { useMemo } from "react";
import { Cpu, Star } from "lucide-react";
import Image from "next/image";
import { TrendingTechnology } from "@/types/technology";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";

export const TechDetails = ({
  setIsDrawerOpen,
  tech,
}: {
  setIsDrawerOpen: (open: boolean) => void;
  tech: TrendingTechnology;
}) => {
  const avgRating = useMemo(() => {
    const total =
      (Number(tech?.avg_practicability) || 0) +
      (Number(tech?.avg_innovation) || 0) +
      (Number(tech?.avg_adaptability) || 0) +
      (Number(tech?.avg_difficulty) || 0) +
      (Number(tech?.avg_usefulness) || 0);
    return (total / 5).toFixed(1);
  }, [tech]);

  const totalReviews = tech?.total_ratings || 0;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
      <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100">
        <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200/80 p-2 flex items-center justify-center shrink-0 overflow-hidden">
          <Image
            src={tech.icon || "/techinika.png"}
            alt={`${tech.name} Logo`}
            width={64}
            height={64}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold text-slate-950 truncate">
            {tech.name}
          </h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1 mt-1">
            <Cpu className="w-3.5 h-3.5" /> Core Technology
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-5 mb-5 border-b border-slate-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Community Rating
        </p>
        <div className="flex items-center gap-3">
          <span className="text-5xl font-extrabold text-slate-950 tabular-nums">
            {avgRating}
          </span>
          <div className="flex flex-col">
            <StarRating rating={+avgRating} />
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
            </p>
          </div>
        </div>
      </div>

      {tech?.description && (
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Overview
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            {tech.description}
          </p>
        </div>
      )}

      <Button
        onClick={() => setIsDrawerOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-3 bg-primary hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
      >
        <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
        Rate This Technology
      </Button>
    </div>
  );
};

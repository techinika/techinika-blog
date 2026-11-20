import { TrendingTechnology } from "@/types/technology";
import { ArrowRight, Star } from "lucide-react";
import Image from "next/image";

export const TechCard = ({ tech }: { tech: TrendingTechnology }) => {
  const avgRating =
    ((Number(tech?.avg_adaptability) || 0) +
      (Number(tech?.avg_difficulty) || 0) +
      (Number(tech?.avg_innovation) || 0) +
      (Number(tech?.avg_practicability) || 0) +
      (Number(tech?.avg_usefulness) || 0)) /
    5;

  return (
    <div className="group flex flex-col p-6 h-full bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200/80 p-2 flex items-center justify-center overflow-hidden shrink-0">
          <Image
            src={tech?.icon || "/techinika.png"}
            alt={`${tech.name} Logo`}
            width={56}
            height={56}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        {typeof tech?.total_ratings === "number" && tech.total_ratings > 0 && (
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {tech.total_ratings} {tech.total_ratings === 1 ? "review" : "reviews"}
          </span>
        )}
      </div>

      <h3 className="text-lg font-bold text-slate-950 group-hover:text-primary transition-colors mb-2">
        {tech.name}
      </h3>
      <p className="text-sm text-slate-600 grow mb-5 line-clamp-2 leading-relaxed">
        {tech.description}
      </p>

      <div className="flex items-center pt-3.5 border-t border-slate-100 mt-auto">
        <Star className="w-4 h-4 fill-amber-400 text-amber-400 mr-1.5 shrink-0" />
        <span className="text-sm font-bold text-slate-900 tabular-nums">
          {avgRating.toFixed(1)}
        </span>
        <span className="text-xs text-slate-400 ml-1">/ 5.0</span>
        <span className="ml-auto text-primary font-semibold text-xs inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
          View &amp; Rate <ArrowRight size={13} />
        </span>
      </div>
    </div>
  );
};

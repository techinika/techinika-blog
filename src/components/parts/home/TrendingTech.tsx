import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import { TrendingTechnology } from "@/types/technology";

export function TrendingTech({
  trendingTechnologies,
}: {
  trendingTechnologies: TrendingTechnology[];
}) {
  if (trendingTechnologies.length === 0) {
    return (
      <div className="text-center bg-white rounded-2xl p-8 border border-slate-200/80">
        <div className="flex justify-center mb-4">
          <div className="p-3.5 bg-slate-100 rounded-xl">
            <TrendingUp className="h-8 w-8 text-slate-400" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          No Top Rated Tech Today
        </h2>
        <p className="text-sm text-slate-600">
          Check back later to see what&apos;s new in the tech world.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
            Tech Radar
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Top Rated Technology
          </h2>
        </div>
        <Link
          href="/technology"
          className="text-sm font-semibold text-primary hover:text-blue-700 inline-flex items-center gap-1 transition-colors shrink-0"
        >
          View all <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {trendingTechnologies.slice(0, 6).map((tech) => (
          <Link
            key={tech?.id || tech.name}
            href={`/technology/${tech?.slug}`}
            className="group bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
              {tech.name}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-5 grow line-clamp-3">
              {tech.description}
            </p>
            <div className="flex items-center text-sm font-semibold text-primary mt-auto pt-4 border-t border-slate-100">
              <span>Read & Review</span>
              <ArrowUpRight className="h-4 w-4 ml-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

import Link from "next/link";
import { Archive, ArrowUpRight, Award } from "lucide-react";
import { FeaturedStartup } from "@/types/company";
import { Separator } from "@/components/ui/separator";
import { isCompanyDiscontinued } from "@/lib/utils";

export function FeaturedStartupBlock({
  startup,
}: {
  startup: FeaturedStartup | null;
}) {
  if (!startup) {
    return (
      <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center text-center">
        <div className="p-3.5 bg-slate-100 rounded-xl mb-3.5">
          <Award className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          No Startup Featured Today
        </h3>
        <p className="text-sm text-slate-600">
          Check back soon to see which company we are highlighting next.
        </p>
      </div>
    );
  }

  const discontinued = isCompanyDiscontinued(startup);

  return (
    <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
        Featured Company
      </p>
      <div className="flex flex-wrap items-center gap-2 mb-2.5">
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
          {startup.name}
        </h3>
        {discontinued && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
            <Archive className="w-3 h-3" />
            Discontinued
          </span>
        )}
      </div>
      <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-5 grow">
        {startup.description.slice(0, 170)}
        {startup.description.length > 170 ? "..." : ""}
      </p>
      <Separator className="mb-4" />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
        <Link
          key={startup?.id}
          href={`/companies/${startup?.slug}`}
          className="inline-flex items-center gap-1 text-primary hover:text-blue-700 hover:underline transition-colors"
        >
          View company profile
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

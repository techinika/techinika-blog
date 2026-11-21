import Link from "next/link";
import { ArrowRight, Briefcase, Zap } from "lucide-react";
import { Opportunity } from "@/types/opportunity";
import { OpportunityCard } from "@/components/parts/opportunities/OpportunityCard";

export const OpportunitySection = ({
  opportunities,
}: {
  opportunities: Opportunity[];
}) => {
  if (!opportunities || opportunities.length === 0) return null;

  return (
    <section className="py-14 sm:py-16 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-[0.14em] flex items-center gap-1.5 mb-1">
              <Zap className="w-3.5 h-3.5" /> Latest Listings
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              New Opportunities
            </h2>
          </div>

          <Link
            href="/opportunities"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-blue-700 transition-colors shrink-0"
          >
            View all opportunities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.length > 0 ? (
            opportunities
              .slice(0, 6)
              .map((opp) => (
                <OpportunityCard key={opp.id} opportunity={opp} />
              ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12 px-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-600">
              <Briefcase className="w-10 h-10 text-slate-400 mb-3" />
              <p className="text-base font-semibold mb-1">
                No active opportunities right now
              </p>
              <p className="text-sm text-center">
                Check back soon for new roles, grants, and tenders.
              </p>
            </div>
          )}
        </div>

        <div className="sm:hidden mt-8 text-center">
          <Link
            href="/opportunities"
            className="inline-flex items-center justify-center gap-2 bg-primary text-white hover:bg-blue-700 px-6 py-3 rounded-xl text-sm font-semibold transition-colors"
          >
            Explore All Opportunities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

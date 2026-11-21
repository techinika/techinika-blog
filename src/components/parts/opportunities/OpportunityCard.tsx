import { generateSlug, isExpired, parseSafeDate } from "@/lib/utils";
import { Opportunity } from "@/types/opportunity";
import { formatDistanceToNow } from "date-fns";
import { ArrowUpRight, Calendar, MapPin, Star } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const OpportunityCard: React.FC<{ opportunity: Opportunity }> = ({
  opportunity,
}) => {
  const parsedExpiry = parseSafeDate(opportunity.expires_at);
  const expired = parsedExpiry ? isExpired(parsedExpiry) : false;
  const orgName =
    opportunity.organization ?? opportunity.company?.name ?? "Techinika Ecosystem";
  const orgLogo =
    opportunity.company?.image?.url ?? opportunity.company?.logo_url ?? null;
  const oppHref = `/opportunities/${
    opportunity?.slug || `${generateSlug(opportunity?.title)}-${opportunity?.id}`
  }`;

  return (
    <article
      className={`group relative bg-white p-6 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
        expired
          ? "border-slate-200/70 bg-slate-50/70 opacity-85"
          : "border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]">
            <span className="text-primary">{opportunity.type}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className={expired ? "text-slate-500" : "text-emerald-700"}>
              {expired ? "Closed" : "Open"}
            </span>
          </div>
          {opportunity.featured && (
            <Star
              className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0"
              aria-label="Featured"
            />
          )}
        </div>

        <h3
          className={`text-lg font-bold leading-snug mb-2.5 group-hover:text-primary transition-colors ${
            expired ? "text-slate-700" : "text-slate-950"
          }`}
        >
          <Link href={oppHref} className="after:absolute after:inset-0 focus:outline-none">
            {opportunity.title}
          </Link>
        </h3>

        <div className="flex items-center gap-2 mb-3">
          {orgLogo && (
            <div className="relative w-5 h-5 rounded-md overflow-hidden border border-slate-200 shrink-0">
              <Image
                src={orgLogo}
                alt={orgName}
                fill
                referrerPolicy="no-referrer"
                sizes="20px"
                className="object-cover"
              />
            </div>
          )}
          <p className="text-xs font-semibold text-slate-600 truncate">
            {orgName}
          </p>
        </div>

        {opportunity.description && (
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {opportunity.description}
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-2 text-xs font-medium">
        {opportunity.location && (
          <div className="flex items-center text-slate-600">
            <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
            <span className="truncate">{opportunity.location}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex items-center gap-1.5 ${
              expired ? "text-red-600" : "text-emerald-700"
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>
              {parsedExpiry
                ? `${expired ? "Closed" : "Closes"} ${formatDistanceToNow(
                    parsedExpiry,
                    { addSuffix: true },
                  )}`
                : "Rolling / Open"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-primary font-semibold shrink-0 group-hover:underline">
            View <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};

import { parseSafeDate, safeFormatDate } from "@/lib/utils";
import { SmallArticle } from "@/types/article";
import { CompanyTab } from "@/types/company";
import { CompanyEvent } from "@/types/event";
import { Opportunity } from "@/types/opportunity";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
} from "lucide-react";
import Link from "next/link";

export const ActivityContent: React.FC<{
  activeTab: CompanyTab;
  events: CompanyEvent[];
  articles: SmallArticle[];
  opportunities: Opportunity[];
}> = ({ activeTab, events, articles, opportunities }) => {
  if (activeTab === "events") {
    if (events.length === 0) {
      return (
        <div className="mt-6 py-10 text-center rounded-xl bg-slate-50 border border-slate-200/70">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-600">
            No events recorded for this company yet.
          </p>
        </div>
      );
    }

    return (
      <ul className="mt-6 space-y-3">
        {events.map((event) => (
          <li key={event.id}>
            <Link
              href={`/events/${event?.event?.slug}`}
              className="group p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition flex items-start gap-3.5"
            >
              <Calendar className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0 grow">
                <h4 className="font-bold text-slate-950 group-hover:text-primary transition-colors">
                  {event?.event?.title}
                </h4>
                <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Starts {safeFormatDate(event?.event?.start_date)}
                  </span>
                  {event?.relationship && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span className="font-semibold text-primary">
                        {event.relationship}
                      </span>
                    </>
                  )}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary shrink-0 mt-1" />
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  if (activeTab === "opportunities") {
    if (opportunities.length === 0) {
      return (
        <div className="mt-6 py-10 text-center rounded-xl bg-slate-50 border border-slate-200/70">
          <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-600">
            No open opportunities listed right now.
          </p>
        </div>
      );
    }

    return (
      <ul className="mt-6 space-y-3">
        {opportunities.map((opp) => (
          <li key={opp.id}>
            <Link
              href={`/opportunities/${opp?.slug}`}
              className="group p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition flex items-start gap-3.5"
            >
              <Briefcase className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
              <div className="min-w-0 grow">
                <h4 className="font-bold text-slate-950 group-hover:text-primary transition-colors">
                  {opp.title}
                </h4>
                <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
                  <span className="font-semibold text-emerald-700">
                    {opp.type}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    {(() => {
                      const expiryDate = parseSafeDate(opp.expires_at);
                      return expiryDate
                        ? `Expires ${formatDistanceToNow(expiryDate, { addSuffix: true })}`
                        : "Rolling / Open";
                    })()}
                  </span>
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary shrink-0 mt-1" />
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="mt-6 py-10 text-center rounded-xl bg-slate-50 border border-slate-200/70">
        <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-medium text-slate-600">
          No news or articles mention this company yet.
        </p>
      </div>
    );
  }

  return (
    <ul className="mt-6 space-y-3">
      {articles.map((article) => (
        <li key={article.id}>
          <Link
            href={`/${article?.slug}`}
            className="group p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition flex items-start gap-3.5"
          >
            <BookOpen className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0 grow">
              <h4 className="font-bold text-slate-950 group-hover:text-primary transition-colors">
                {article.title}
              </h4>
              <p className="text-xs text-slate-600 mt-1.5">
                Published{" "}
                {(() => {
                  const pubDate = parseSafeDate(article?.published_at ?? article?.created_at);
                  return pubDate
                    ? formatDistanceToNow(pubDate, { addSuffix: true })
                    : "recently";
                })()}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary shrink-0 mt-1" />
          </Link>
        </li>
      ))}
    </ul>
  );
};

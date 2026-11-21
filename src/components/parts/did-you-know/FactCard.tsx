import { DidYouKnow } from "@/types/article";
import { ArrowRight, Calendar, ExternalLink, Lightbulb } from "lucide-react";
import Link from "next/link";
import { normalizeHttpUrl, safeFormatDate } from "@/lib/utils";

export const FactCard = ({ fact }: { fact: DidYouKnow }) => {
  const date = safeFormatDate(fact.created_at, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const safeExternalLink = normalizeHttpUrl(fact.link);

  return (
    <article className="group relative bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500 transition-colors">
          <Lightbulb size={18} />
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
          <Calendar size={13} className="text-slate-400" />
          <span>{date}</span>
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-950 mb-2.5 leading-snug group-hover:text-primary transition-colors line-clamp-2">
        <Link
          href={`/did-you-know/${fact?.slug}`}
          className="after:absolute after:inset-0 focus:outline-none"
        >
          {fact.title}
        </Link>
      </h3>

      <p className="text-slate-600 text-sm leading-relaxed mb-5 line-clamp-3 grow">
        {fact.summary}
      </p>

      <div className="relative z-10 pt-3.5 border-t border-slate-100 mt-auto flex items-center justify-between text-xs">
        <Link
          href={`/did-you-know/${fact?.slug}`}
          className="text-primary font-semibold inline-flex items-center gap-1 group-hover:gap-1.5 transition-all"
        >
          Read full story <ArrowRight size={14} />
        </Link>

        {safeExternalLink && (
          <a
            href={safeExternalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title="External Source"
            aria-label="Open external source"
          >
            <ExternalLink size={15} />
          </a>
        )}
      </div>
    </article>
  );
};

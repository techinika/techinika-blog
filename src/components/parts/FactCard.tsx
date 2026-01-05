import { DidYouKnow } from "@/types/article";
import { ArrowRight, Calendar, ExternalLink, Lightbulb } from "lucide-react";
import Link from "next/link";

export const FactCard = ({ fact }: { fact: DidYouKnow }) => {
  const date = new Date(fact.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="group bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
          <Lightbulb size={20} />
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Calendar size={14} />
          {date}
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary transition-colors">
        {fact.title}
      </h3>

      <p className="text-slate-600 text-sm leading-relaxed mb-4 grow">
        {fact.summary}
      </p>

      <div className="pt-4 border-t border-slate-50 mt-auto">
        <div className="flex items-center justify-between text-sm">
          <Link
            href={`/did-you-know/${fact?.slug}`}
            className="text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all"
          >
            Read full story <ArrowRight size={16} />
          </Link>

          {fact.link && (
            <Link
              href={fact.link}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="External Source"
            >
              <ExternalLink size={18} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

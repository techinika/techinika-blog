import Link from "next/link";
import { Lightbulb, CalendarDays, ArrowRight } from "lucide-react";
import { DidYouKnow } from "@/types/article";
import { Separator } from "@/components/ui/separator";

export function DidYouKnowCard({
  didYouKnow,
}: {
  didYouKnow: DidYouKnow | null;
}) {
  if (!didYouKnow) {
    return (
      <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center text-center">
        <div className="p-3.5 bg-slate-100 rounded-xl mb-3.5">
          <CalendarDays className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          Nothing new today
        </h3>
        <p className="text-sm text-slate-600">
          Check back tomorrow for the next tech fact.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-700 mb-2">
        <Lightbulb className="h-4 w-4 text-amber-500" />
        <span>Did You Know?</span>
      </div>
      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight mb-2.5">
        {didYouKnow.title}
      </h3>
      <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-5 grow">
        {didYouKnow.summary}
      </p>
      <Separator className="mb-4" />
      <Link
        href={`/did-you-know/${didYouKnow?.slug}`}
        className="inline-flex items-center gap-1.5 text-primary hover:text-blue-700 hover:underline text-sm font-semibold w-fit"
      >
        Read the full fact <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

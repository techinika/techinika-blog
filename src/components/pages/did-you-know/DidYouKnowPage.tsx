"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, BookOpen, Sparkles, X } from "lucide-react";
import { DidYouKnow } from "@/types/article";
import { getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import Loading from "@/app/loading";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { FactCard } from "@/components/parts/did-you-know/FactCard";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";

export default function DidYouKnowPage({
  initialFacts = [],
  initialLatestArticles = [],
}: {
  initialFacts?: DidYouKnow[];
  initialLatestArticles?: any[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [facts, setFacts] = useState<DidYouKnow[]>(initialFacts);
  const [loading, setLoading] = useState(initialFacts.length === 0);
  const [latestArticles, setLatestArticles] = useState<any[]>(
    initialLatestArticles,
  );

  useEffect(() => {
    if (initialFacts.length > 0 && initialLatestArticles.length > 0) return;
    const getData = async () => {
      setLoading(true);
      const [data, latest] = await Promise.all([
        getAllDidYouKnows(),
        getLatestArticles(),
      ]);
      setLatestArticles(latest ?? []);
      setFacts(data ?? []);
      setLoading(false);
    };
    getData();
  }, [initialFacts.length, initialLatestArticles.length]);

  const filteredFacts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return facts;
    return facts.filter(
      (fact) =>
        fact.title.toLowerCase().includes(query) ||
        fact.summary?.toLowerCase().includes(query) ||
        fact.content.toLowerCase().includes(query),
    );
  }, [searchQuery, facts]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Curated Tech Trivia
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 tracking-tight">
                Did You Know?
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Explore surprising historical milestones, technical breakthroughs,
                and memorable stories shaping modern technology.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {facts.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Tech Facts
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-12">
        <section
          aria-label="Search facts"
          className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="relative grow max-w-xl">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <input
              type="text"
              aria-label="Search facts, technologies, or keywords"
              placeholder="Search facts, technologies, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition text-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <p className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
            Showing {filteredFacts.length}{" "}
            {filteredFacts.length === 1 ? "fact" : "facts"}
          </p>
        </section>

        {filteredFacts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFacts.map((fact) => (
              <FactCard key={fact.id} fact={fact} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 px-6">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
              <BookOpen size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              No facts found
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your search keywords to find another fact.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-5 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-primary transition-colors"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
}

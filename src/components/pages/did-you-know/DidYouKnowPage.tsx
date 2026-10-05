"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, BookOpen, Sparkles } from "lucide-react";
import { DidYouKnow } from "@/types/article";
import { getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import Loading from "@/app/loading";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { FactCard } from "@/components/parts/did-you-know/FactCard";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { Breadcrumb } from "@/components/ui/breadcrumb";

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
  const [latestArticles, setLatestArticles] = useState<any[]>(initialLatestArticles);

  useEffect(() => {
    if (initialFacts.length > 0 && initialLatestArticles.length > 0) return;
    const getData = async () => {
      setLoading(true);
      const data = await getAllDidYouKnows();
      const latest = await getLatestArticles();
      setLatestArticles(latest ?? []);

      setFacts(data ?? []);
      setLoading(false);
    };
    getData();
  }, [initialFacts.length, initialLatestArticles.length]);

  const filteredFacts = useMemo(() => {
    return facts.filter((fact) => {
      const matchesSearch =
        fact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fact.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [searchQuery, facts]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100">
      <header className="border-b border-gray-200 bg-white text-gray-900 py-12 mb-10 p-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Did You Know" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-gray-500 flex items-center text-sm font-semibold mb-2">
            <Sparkles className="w-4 h-4 mr-1.5" /> UNLIMITED KNOWLEDGE
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 tracking-tight">
            Did You Know?
          </h1>
          <p className="text-lg text-gray-500">
            A curated collection of tech trivia, historical milestones, and
            fascinating facts from the ever-evolving world of technology.
          </p>
        </div>
      </header>

      <div className="max-w-6xl  mx-auto bg-white p-6 rounded-xl shadow-xl border border-gray-100 mb-10 -mt-16 relative">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative grow w-full">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search facts, technologies, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-100/50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all text-slate-900"
            />
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-6 mb-10">
        {filteredFacts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFacts.map((fact) => (
              <FactCard key={fact.id} fact={fact} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
              <BookOpen size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              No facts found
            </h3>
            <p className="text-slate-500">
              Try adjusting your search or filters to find what you're looking
              for.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
              }}
              className="mt-6 text-primary font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>
      <LatestArticlesSection latestArticles={latestArticles} limit={3} />
    </div>
  );
}

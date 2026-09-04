"use client";

import { searchArticles } from "@/supabase/crud/GET/search";
import Link from "next/link";
import React, { useEffect, useState, useRef } from "react";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const searchInputRef: any = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
      performSearch(q);
    }
    searchInputRef.current?.focus();
  }, []);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    const newUrl = `${window.location.pathname}?q=${encodeURIComponent(query)}`;
    window.history.pushState({ path: newUrl }, "", newUrl);

    try {
      const data = await searchArticles(query);

      const formatted = data.map((article: any) => ({
        id: article.id,
        title: article.title,
        slug: article.slug,
        category: article.category?.name || "General",
        excerpt: article.excerpt,
        date: new Date(article.published_at ?? article.created_at).toLocaleDateString(),
      }));

      setResults(formatted);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: any) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 pt-16 pb-12 px-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
              Techinika <span className="text-primary">Search</span>
            </h1>
            <p className="text-slate-500">
              Discover articles, tutorials, and insights from the tech world.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <svg
                className="h-6 w-6 text-slate-400 group-focus-within:text-primary transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What are you looking for?"
              className="block w-full pl-16 pr-24 py-5 text-xl bg-white border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-primary transition-all shadow-lg shadow-slate-100 placeholder:text-slate-300"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-3 top-2.5 bottom-2.5 px-6 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 flex items-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
              ) : null}
              {isLoading ? "Searching..." : "Search"}
            </button>
          </form>

          {hasSearched && !isLoading && (
            <div className="mt-4 flex items-center justify-between text-sm text-slate-500 px-2">
              <span>Showing results for "{searchQuery}"</span>
              <span>{results.length} results found</span>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-white p-6 rounded-2xl border border-slate-200"
              >
                <div className="h-4 w-24 bg-slate-200 rounded mb-4"></div>
                <div className="h-6 w-3/4 bg-slate-200 rounded mb-2"></div>
                <div className="h-4 w-full bg-slate-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : hasSearched && results.length > 0 ? (
          <div className="space-y-6">
            {results.map((article) => (
              <Link key={article?.slug} href={`/${article?.slug}`}>
                <article className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer my-5">
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-primary text-xs font-bold uppercase tracking-wider">
                      {article?.category}
                    </span>
                    <span className="text-slate-300 text-xs">•</span>
                    <span className="text-slate-500 text-xs">
                      {article?.date}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 group-hover:text-primary transition-colors mb-2">
                    {article?.title}
                  </h2>
                  <p className="text-slate-600 leading-relaxed mb-4">
                    {article?.summary}
                  </p>
                  <div className="flex items-center text-primary font-semibold text-sm">
                    Read article
                    <svg
                      className="ml-1 w-4 h-4 transition-transform group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : hasSearched && !isLoading ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 rounded-full mb-4 text-slate-400">
              <svg
                className="w-10 h-10"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              No articles found
            </h3>
            <p className="text-slate-500 max-w-xs mx-auto">
              We couldn't find anything matching your search. Try different
              keywords or browse our categories.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setHasSearched(false);
              }}
              className="mt-6 text-primary font-bold hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-slate-400 font-medium italic">
              Type something to explore Techinika...
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

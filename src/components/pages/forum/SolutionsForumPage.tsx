"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Lightbulb, AlertCircle, Plus, X, MessageSquare } from "lucide-react";
import { ForumTopic } from "@/types/forum";
import { TopicCard } from "@/components/parts/forum/TopicCard";
import { TopicForm } from "@/components/parts/forum/TopicForm";
import { CustomPagination } from "@/components/parts/miscelaneous/Pagination";
import Loading from "@/app/loading";

const ITEMS_PER_PAGE = 12;

interface SolutionsForumPageProps {
  initialTopics?: ForumTopic[];
  initialTotal?: number;
}

export const SolutionsForumPage: React.FC<SolutionsForumPageProps> = ({
  initialTopics,
  initialTotal = 0,
}) => {
  const hasInitialData = initialTopics !== undefined;
  const [topics, setTopics] = useState<ForumTopic[]>(initialTopics ?? []);
  const [total, setTotal] = useState(initialTotal);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [loading, setLoading] = useState(!hasInitialData);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchTopics = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
      });
      if (selectedType !== "all") {
        params.set("type", selectedType);
      }

      const response = await fetch(`/api/forum?${params}`);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to load forum ideas");
      }

      setTopics(Array.isArray(data.topics) ? data.topics : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
    } catch (err: any) {
      console.error("Failed to fetch topics:", err);
      setFetchError(err?.message || "Unable to load discussions right now.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedType]);

  useEffect(() => {
    if (!hasInitialData || currentPage !== 1 || selectedType !== "all") {
      fetchTopics();
    }
  }, [fetchTopics, hasInitialData, currentPage, selectedType]);

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setCurrentPage(1);
    setSelectedType("all");
    fetchTopics();
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <header className="bg-slate-950 text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <MessageSquare className="w-4 h-4" /> Community Forum
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
                Solutions Forum
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Share everyday problems worth solving or solutions others can learn from across Rwanda&apos;s tech community.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors w-fit shrink-0 ${
                showForm
                  ? "bg-slate-800 text-white hover:bg-slate-700"
                  : "bg-primary text-white hover:bg-blue-700"
              }`}
            >
              {showForm ? (
                <>
                  <X className="w-4 h-4" /> Close Form
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" /> Share an Idea
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {showForm ? (
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">
                  Post to the Solutions Forum
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Start a discussion around a challenge or practical solution.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <TopicForm onSuccess={handleFormSuccess} />
          </section>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-950">
                Spot an everyday challenge or discovered a smart fix?
              </p>
              <p className="text-sm text-slate-600 mt-0.5">
                Every great venture starts with someone naming a real problem or sharing what worked.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors shrink-0 w-fit"
            >
              <Plus className="w-4 h-4" /> New Post
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter forum ideas by category"
            className="inline-flex items-center gap-1 bg-white p-1.5 rounded-xl border border-slate-200/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedType === "all"}
              onClick={() => handleTypeChange("all")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedType === "all"
                  ? "bg-slate-950 text-white"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              All Ideas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedType === "problem"}
              onClick={() => handleTypeChange("problem")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                selectedType === "problem"
                  ? "bg-red-600 text-white"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              Problems
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedType === "solution"}
              onClick={() => handleTypeChange("solution")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                selectedType === "solution"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              Solutions
            </button>
          </div>

          <p className="text-sm text-slate-600 font-medium tabular-nums">
            {total} {total === 1 ? "discussion" : "discussions"}
          </p>
        </div>

        {fetchError && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center justify-between gap-4 text-sm text-red-800">
            <span>{fetchError}</span>
            <button
              type="button"
              onClick={fetchTopics}
              className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <Loading />
        ) : topics.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white rounded-2xl border border-slate-200/80">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <h3 className="text-xl font-bold text-slate-900 mb-1">
              No discussions yet
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Be the first to share a problem or solution with the community.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Share Your Idea
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {topics.map((topic) => (
                <TopicCard key={topic.id} topic={topic} />
              ))}
            </div>

            {total > ITEMS_PER_PAGE && (
              <div className="pt-4">
                <CustomPagination
                  totalItems={total}
                  itemsPerPage={ITEMS_PER_PAGE}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Lightbulb, AlertCircle, Plus, X } from "lucide-react";
import { ForumTopic } from "@/types/forum";
import { TopicCard } from "@/components/parts/forum/TopicCard";
import { TopicForm } from "@/components/parts/forum/TopicForm";
import { ClientPaginationBar } from "@/components/ui/pagination-bar";
import Loading from "@/app/loading";
import { Breadcrumb } from "@/components/ui/breadcrumb";

const ITEMS_PER_PAGE = 12;

interface SolutionsForumPageProps {
  initialTopics?: ForumTopic[];
  initialTotal?: number;
}

export const SolutionsForumPage: React.FC<SolutionsForumPageProps> = ({
  initialTopics = [],
  initialTotal = 0,
}) => {
  const [topics, setTopics] = useState<ForumTopic[]>(initialTopics);
  const [total, setTotal] = useState(initialTotal);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [loading, setLoading] = useState(initialTopics.length === 0);
  const [showForm, setShowForm] = useState(false);

  const fetchTopics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
      });
      if (selectedType !== "all") {
        params.set("type", selectedType);
      }

      const response = await fetch(`/api/forum?${params}`);
      const data = await response.json();

      if (response.ok) {
        setTopics(data.topics);
        setTotal(data.total);
      }
    } catch (err) {
      console.error("Failed to fetch topics:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedType]);

  useEffect(() => {
    if (initialTopics.length === 0 || currentPage !== 1 || selectedType !== "all") {
      fetchTopics();
    }
  }, [fetchTopics, initialTopics.length, currentPage, selectedType]);

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setCurrentPage(1);
    fetchTopics();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Solutions Forum" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <Lightbulb className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider opacity-80">
                Community Forum
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold">
                Solutions Forum
              </h1>
            </div>
          </div>
          <p className="text-lg opacity-90 max-w-3xl">
            What problem do you face every day that needs solving? What solution
            have you recently discovered that others should know about? Share
            your ideas and help build the next big thing.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-16">
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Share Your Idea
            </h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all ${
                showForm
                  ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  : "bg-primary text-white hover:bg-primary/90"
              }`}
            >
              {showForm ? (
                <>
                  <X className="w-4 h-4" /> Close
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" /> New Idea
                </>
              )}
            </button>
          </div>

          {showForm && (
            <div className="border-t border-gray-100 pt-6">
              <TopicForm onSuccess={handleFormSuccess} />
            </div>
          )}

          {!showForm && (
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <p className="text-gray-700 text-sm leading-relaxed">
                <strong className="text-primary">
                  What everyday problem do you wish had a simpler solution?
                </strong>
                <br />
                <strong className="text-primary">
                  What solution have you found that more people need to know
                  about?
                </strong>
                <br />
                Every great company started with someone identifying a problem
                or a solution worth sharing.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => handleTypeChange("all")}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
              selectedType === "all"
                ? "bg-primary text-white"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            All Ideas
          </button>
          <button
            onClick={() => handleTypeChange("problem")}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              selectedType === "problem"
                ? "bg-red-500 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            Problems
          </button>
          <button
            onClick={() => handleTypeChange("solution")}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              selectedType === "solution"
                ? "bg-green-500 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            Solutions
          </button>
        </div>

        {loading ? (
          <Loading />
        ) : topics.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <Lightbulb className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-bold text-gray-500 mb-2">
              No ideas yet
            </h3>
            <p className="text-gray-400 mb-6">
              Be the first to share a problem or solution!
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5 inline mr-1" />
              Share Your Idea
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topics.map((topic) => (
                <TopicCard key={topic.id} topic={topic} />
              ))}
            </div>

            {total > ITEMS_PER_PAGE && (
              <div className="mt-8">
                <ClientPaginationBar
                  pageCount={Math.ceil(total / ITEMS_PER_PAGE)}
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

"use client";

import React, { useState, useMemo, useEffect } from "react";
import { SmallArticle } from "@/types/article";
import { Author } from "@/types/users";
import {
  getAuthorByUsername,
  getAuthorContributedArticles,
} from "@/supabase/crud/GET/author";
import Loading from "@/app/loading";
import AuthorHeader from "../parts/author/AuthorHeader";
import AuthorArticles from "../parts/author/AuthorArticles";

interface AuthorPageProps {
  username: string;
  initialAuthor?: Author | null;
  initialArticles?: SmallArticle[];
  initialContributedArticles?: SmallArticle[];
}

const ITEMS_PER_PAGE = 9;

const AuthorPage = ({
  username,
  initialAuthor,
  initialArticles = [],
  initialContributedArticles,
}: AuthorPageProps) => {
  const [author, setAuthor] = useState<Author | null>(initialAuthor || null);
  const [articles, setArticles] = useState<SmallArticle[]>(initialArticles);
  const [contributedArticles, setContributedArticles] = useState<SmallArticle[]>(
    initialContributedArticles ?? [],
  );
  const [activeTab, setActiveTab] = useState<"written" | "contributed">(
    initialArticles.length === 0 &&
      (initialContributedArticles?.length ?? 0) > 0
      ? "contributed"
      : "written",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(!initialAuthor);
  const [loadingContributed, setLoadingContributed] = useState(
    initialContributedArticles === undefined && Boolean(initialAuthor),
  );
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (initialAuthor) {
      setAuthor(initialAuthor);
      setArticles(initialArticles);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getAuthorByUsername(username);
        setAuthor(data);
        setArticles(data?.articles ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [username, initialAuthor, initialArticles]);

  useEffect(() => {
    if (!author || initialContributedArticles !== undefined) return;

    const fetchContributed = async () => {
      setLoadingContributed(true);
      try {
        const data = await getAuthorContributedArticles(author.id, 100, 0);
        setContributedArticles(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingContributed(false);
      }
    };
    fetchContributed();
  }, [author, initialContributedArticles]);

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleTabChange = (tab: "written" | "contributed") => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const sourceList =
    activeTab === "written" ? articles : contributedArticles;

  const filteredList = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return sourceList;
    return sourceList.filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.summary?.toLowerCase().includes(query),
    );
  }, [sourceList, searchTerm]);

  const totalItems = filteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const currentItems = filteredList.slice(start, start + ITEMS_PER_PAGE);

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <AuthorHeader
        author={author}
        writtenCount={articles.length}
        contributedCount={contributedArticles.length}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <AuthorArticles
          author={author}
          writtenCount={articles.length}
          contributedCount={contributedArticles.length}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          currentItems={currentItems}
          totalItems={totalItems}
          currentPage={safePage}
          onPageChange={handlePageChange}
          loadingContributed={loadingContributed}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          itemsPerPage={ITEMS_PER_PAGE}
        />
      </main>
    </div>
  );
};

export default AuthorPage;

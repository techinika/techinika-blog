"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { SmallArticle } from "@/types/article";
import Loading from "@/app/loading";
import { SubscriptionCTA } from "../parts/subscription/SubscriptionCTA";
import { Author } from "@/types/users";
import { getAuthorByUsername, getAuthorArticles, searchAuthorArticles, getAuthorContributedArticles } from "@/supabase/crud/GET/author";
import AuthorHeader from "../parts/author/AuthorHeader";
import AuthorArticles from "../parts/author/AuthorArticles";

interface AuthorPageProps {
  username: string;
  initialAuthor?: Author | null;
  initialArticles?: SmallArticle[];
}

const AuthorPage = ({ username, initialAuthor, initialArticles = [] }: AuthorPageProps) => {
  const [author, setAuthor] = useState<Author | null>(initialAuthor || null);
  const [articles, setArticles] = useState<SmallArticle[]>(initialArticles);
  const [contributedArticles, setContributedArticles] = useState<SmallArticle[]>([]);
  const [activeTab, setActiveTab] = useState<"written" | "contributed">("written");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(!initialAuthor);
  const [loadingContributed, setLoadingContributed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length >= 9);
  const [hasMoreContributed, setHasMoreContributed] = useState(true);
  const itemsPerPage = 9;

  useEffect(() => {
    if (initialAuthor) {
      setAuthor(initialAuthor);
      setArticles(initialArticles);
      setLoading(false);
    } else {
      const fetchData = async () => {
        setLoading(true);
        try {
          const data = await getAuthorByUsername(username);
          setAuthor(data);
          if (data) {
            setArticles(data.articles || []);
            setHasMore((data.articles?.length || 0) >= 9);
          } else {
            setArticles([]);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [username]);

  useEffect(() => {
    if (!author) return;

    const fetchContributedArticles = async () => {
      setLoadingContributed(true);
      try {
        const articles = await getAuthorContributedArticles(author.id, itemsPerPage, 0);
        setContributedArticles(articles);
        setHasMoreContributed(articles.length >= itemsPerPage);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingContributed(false);
      }
    };

    fetchContributedArticles();
  }, [author]);

  const filteredArticles = useMemo(() => {
    if (!searchTerm.trim()) return articles;
    const term = searchTerm.toLowerCase();
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(term) ||
        a.summary?.toLowerCase().includes(term)
    );
  }, [articles, searchTerm]);

  const loadMoreArticles = useCallback(async () => {
    if (loadingMore || !hasMore || !author) return;
    
    setLoadingMore(true);
    try {
      const offset = currentPage * itemsPerPage;
      const newArticles = searchTerm.trim()
        ? await searchAuthorArticles(author.id, searchTerm, itemsPerPage, offset)
        : await getAuthorArticles(author.id, itemsPerPage, offset);
      
      if (newArticles.length > 0) {
        setArticles((prev) => [...prev, ...newArticles]);
        setHasMore(newArticles.length >= itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingMore(false);
    }
  }, [author, currentPage, loadingMore, hasMore, searchTerm]);

  const handleSearch = useCallback(async (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
    
    if (!author) return;
    
    if (!term.trim()) {
      const initialArts = await getAuthorArticles(author.id, itemsPerPage, 0);
      setArticles(initialArts);
      setHasMore(initialArts.length >= itemsPerPage);
    } else {
      const searched = await searchAuthorArticles(author.id, term, itemsPerPage, 0);
      setArticles(searched);
      setHasMore(searched.length >= itemsPerPage);
    }
  }, [author]);

  if (loading) {
    return <Loading />;
  }

  const totalItems = filteredArticles.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = filteredArticles.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
    
    if (pageNumber > currentPage && hasMore && !searchTerm.trim()) {
      loadMoreArticles();
    }
  };

  return (
    <div className="min-h-screen">
      <AuthorHeader author={author} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AuthorArticles
          author={author}
          contributedArticles={contributedArticles}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          currentItems={currentItems}
          totalItems={totalItems}
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          loadingMore={loadingMore}
          hasMore={hasMore}
          onLoadMore={loadMoreArticles}
          loadingContributed={loadingContributed}
          searchTerm={searchTerm}
          itemsPerPage={itemsPerPage}
          filteredArticles={filteredArticles}
        />
      </div>
    </div>
  );
};

export default AuthorPage;

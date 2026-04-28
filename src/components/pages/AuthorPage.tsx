"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  MapPin,
  Search,
  User,
  Clock,
  TrendingUp,
  AlertTriangle,
  Twitter,
  Github,
  Linkedin,
  Globe,
} from "lucide-react";
import { Input } from "../ui/input";
import { SmallArticle } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Loading from "@/app/loading";
import { SubscriptionCTA } from "../parts/subscription/SubscriptionCTA";
import Link from "next/link";
import { CustomPagination } from "../parts/miscelaneous/Pagination";
import { Author } from "@/types/users";
import { getAuthorByUsername, getAuthorArticles, searchAuthorArticles, getAuthorContributedArticles } from "@/supabase/crud/GET/author";

const ArticleCard = ({ article }: { article: SmallArticle }) => (
  <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition duration-300 transform hover:-translate-y-0.5">
    <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
      {article.title}
    </h3>
    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
      {article?.summary}
    </p>
    <div className="flex justify-between items-center text-xs text-gray-500">
      <div className="flex items-center">
        <Clock className="w-3.5 h-3.5 mr-1" />
        <span>
          {formatDistanceToNow(new Date(article?.published_at ?? article?.created_at), { addSuffix: true })}
        </span>
      </div>
      <Link href={`/${article?.slug}`} className="text-primary font-medium">
        Read More &rarr;
      </Link>
    </div>
  </div>
);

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
          console.log(error);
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
        console.log(error);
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
      console.log(error);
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

  const renderArticles = useCallback((articleList: SmallArticle[]) => {
    if (articleList.length === 0) {
      return (
        <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
          <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-yellow-500" />
          <p className="text-lg font-medium">
            No articles match your current search and filters.
          </p>
          <p className="text-sm mt-1">
            Try adjusting the search or type filter above.
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-5">
        {articleList.map((article: SmallArticle) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    );
  }, []);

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
      <header className="bg-primary text-white pt-16 pb-32 shadow-2xl rounded-b-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p
            className="text-blue-300
           flex items-center text-sm font-semibold mb-2"
          >
            <User className="w-4 h-4 mr-1.5" /> AUTHOR PROFILE
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 tracking-tight">
            {author?.name}
          </h1>
          {author?.title && (
            <p className="text-lg text-blue-300">{author.title}</p>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 -mt-20 relative mb-5">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="flex flex-col items-center">
              {(author?.image?.url || author?.image_url) && (
                <img
                  src={(author?.image?.url || author?.image_url) ?? ''}
                  alt={author.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-blue-200 shadow-md"
                />
              )}
              <div className="mt-4 flex space-x-3">
                {author?.x_handle && (
                  <Link
                    href={`https://x.com/${author?.x_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-primary transition"
                  >
                    <Twitter className="w-5 h-5" />
                  </Link>
                )}
                {author?.github_handle && (
                  <Link
                    href={`https://github.com/${author?.github_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-gray-800 transition"
                  >
                    <Github className="w-5 h-5" />
                  </Link>
                )}
                {author?.linkedin_handle && (
                  <Link
                    href={`${author?.linkedin_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-gray-800 transition"
                  >
                    <Linkedin className="w-5 h-5" />
                  </Link>
                )}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 hidden md:block">
                {author?.name}
              </h2>
              <p className="text-gray-700 mb-4 italic leading-relaxed">
                {author?.bio}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm text-gray-500 font-medium">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1 text-primary" />
                  {author?.location}
                </div>
                {author?.external_link && (
                  <Link
                    href={author.external_link}
                    target="_blank"
                    className="flex items-center text-primary hover:text-primary transition"
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    Personal Portfolio
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {contributedArticles.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-10">
            <div className="flex gap-4 border-b">
              <button
                onClick={() => setActiveTab("written")}
                className={`pb-3 px-2 font-medium transition-colors relative ${
                  activeTab === "written"
                    ? "text-primary border-b-2 border-primary"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Written by {author?.name}
                <span className="ml-2 text-sm text-gray-400">({articles.length})</span>
              </button>
              <button
                onClick={() => setActiveTab("contributed")}
                className={`pb-3 px-2 font-medium transition-colors relative ${
                  activeTab === "contributed"
                    ? "text-primary border-b-2 border-primary"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Contributed to
                <span className="ml-2 text-sm text-gray-400">({contributedArticles.length})</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === "written" ? (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
              <TrendingUp className="w-6 h-6 mr-2 text-primary" />{" "}
              {`${author?.name}'s articles`}
              <span className="ml-3 text-lg font-extrabold text-primary">
                ({filteredArticles.length})
              </span>
            </h2>
            {renderArticles(currentItems)}
            {filteredArticles.length > itemsPerPage && (
              <CustomPagination
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            )}
            {hasMore && !searchTerm && (
              <button
                onClick={loadMoreArticles}
                disabled={loadingMore}
                className="w-full py-3 mt-4 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load More Articles"}
              </button>
            )}
          </section>
        ) : (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
              <TrendingUp className="w-6 h-6 mr-2 text-primary" />{" "}
              Articles {author?.name} contributed to
              <span className="ml-3 text-lg font-extrabold text-primary">
                ({contributedArticles.length})
              </span>
            </h2>
            {loadingContributed ? (
              <div className="text-center py-8 text-gray-500">Loading contributed articles...</div>
            ) : contributedArticles.length === 0 ? (
              <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-lg font-medium">No contributed articles found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-5">
                {contributedArticles.map((article: SmallArticle) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AuthorPage;

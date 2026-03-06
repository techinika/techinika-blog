"use client";

import React, { useState, useEffect, useCallback } from "react";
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
import { getAuthorByUsername } from "@/supabase/crud/GET/author";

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
          {formatDistanceToNow(article?.created_at, { addSuffix: true })}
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
}

const AuthorPage = ({ username }: AuthorPageProps) => {
  const [author, setAuthor] = useState<Author | null>(null);
  const [articles, setArticles] = useState<SmallArticle[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getAuthorByUsername(username);

        setAuthor(data);
        if (data) {
          setArticles(data.articles || []);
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
  }, []);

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

  const totalItems = articles.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = articles.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  return (
    <div className="min-h-screen bg-gray-50">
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
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 -mt-20 relative">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="flex flex-col items-center">
              {author?.image_url && (
                <img
                  src={author?.image_url}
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

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-10">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Search className="w-6 h-6 mr-2 text-primary" /> Filter Articles
          </h2>
          <div>
            <div className="relative col-span-1 md:col-span-2">
              <Input
                placeholder={`Search ${author?.name}'s articles by title or excerpt...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12"
              />
              <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
            <TrendingUp className="w-6 h-6 mr-2 text-primary" />{" "}
            {`${author?.name}'s articles`}
            <span className="ml-3 text-lg font-extrabold text-primary">
              ({articles.length})
            </span>
          </h2>
          {renderArticles(currentItems)}
          {articles.length > itemsPerPage && (
            <CustomPagination
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          )}
        </section>

        <SubscriptionCTA />
      </div>
    </div>
  );
};

export default AuthorPage;

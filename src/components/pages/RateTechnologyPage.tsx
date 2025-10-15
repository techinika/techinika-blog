"use client";

import Loading from "@/app/loading";
import { getTrendingTechnologies } from "@/supabase/crud/GET";
import React, { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { TechCard } from "../parts/OneTechCard";
import { TrendingTechnology } from "@/types/article";
import { CustomPagination } from "../parts/Pagination";
import { generateSlug } from "@/lib/utils";
import Link from "next/link";

function RateTechnologyPage() {
  const [technologies, setTechnologies] = useState<TrendingTechnology[]>([]);
  const [allTechnologies, setAllTechnologies] = useState<TrendingTechnology[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 12;

  const googleAdsenseId = "ca-pub-1268572467254702";

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);

  useEffect(() => {
    const fetchTech = async () => {
      try {
        const data = await getTrendingTechnologies();
        setTechnologies(data);
        setAllTechnologies(data);
      } catch (err) {
        console.error("Failed to fetch technologies:", err);
        setError(
          "Failed to load technologies. Please check the Supabase connection."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchTech();
  }, []);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 p-8 flex justify-center items-center">
        <p className="text-xl text-red-400">{error}</p>
      </div>
    );
  }

  const filterTechnologies = () => {
    if (!searchTerm || searchTerm.trim() === "") {
      return allTechnologies;
    }

    const lowerCaseTerm = searchTerm.toLowerCase().trim();

    return technologies.filter((tech) => {
      if (tech.name.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }

      if (tech.description.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }

      return false;
    });
  };

  const totalItems = technologies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = technologies.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    if (e.target.value.trim() === "") {
      setTechnologies(allTechnologies);
      setCurrentPage(1);
      return;
    }
    setCurrentPage(1);
    setTechnologies(filterTechnologies());
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <div className="container mx-auto p-8">
        <div className="flex items-center justify-between flex-wrap">
          <div>
            <h1 className="text-4xl font-extrabold py-2">
              Trending Technologies
            </h1>
            <p className="text-lg text-gray-400">
              Rate and share your opinions on the most influential technologies
              shaping the industry.
            </p>
          </div>
          <Input
            type="text"
            placeholder="Search technology..."
            className="w-64"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 py-6">
          {currentItems.length > 0 &&
            currentItems.map((tech, index) => (
              <Link
                href={`/technology/${tech.slug ?? generateSlug(tech?.name)}`}
                key={index + 1}
              >
                <TechCard tech={tech} />
              </Link>
            ))}
        </div>
        {technologies.length > itemsPerPage && (
          <CustomPagination
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
}

export default RateTechnologyPage;

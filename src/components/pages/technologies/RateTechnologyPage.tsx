"use client";

import Loading from "@/app/loading";
import { generateSlug, googleAdsenseId } from "@/lib/utils";
import { Code, Search } from "lucide-react";
import { useEffect, useMemo, useState, ChangeEvent } from "react";
import Link from "next/link";
import { TrendingTechnology } from "@/types/technology";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { TechCard } from "@/components/parts/technologies/OneTechCard";
import { ClientPaginationBar } from "@/components/ui/pagination-bar";
import { Breadcrumb } from "@/components/ui/breadcrumb";

const Input = ({
  type,
  placeholder,
  className,
  value,
  onChange,
}: {
  type: string;
  placeholder: string;
  className: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) => (
  <div className="relative w-full max-w-sm">
    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
    <input
      type={type}
      placeholder={placeholder}
      className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-primary focus:border-primary transition duration-150 ${className}`}
      value={value}
      onChange={onChange}
    />
  </div>
);

function RateTechnologyPage() {
  const [technologies, setTechnologies] = useState<TrendingTechnology[]>([]);
  const [allTechnologies, setAllTechnologies] = useState<TrendingTechnology[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 12;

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
          "Failed to load technologies. Please check the Supabase connection.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchTech();
  }, []);
  const filteredTechnologies = useMemo(() => {
    if (!searchTerm || searchTerm.trim() === "") {
      return allTechnologies;
    }

    const lowerCaseTerm = searchTerm.toLowerCase().trim();

    return allTechnologies.filter((tech) => {
      if (tech.name.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }
      if (tech.description.toLowerCase().includes(lowerCaseTerm)) {
        return true;
      }
      return false;
    });
  }, [searchTerm, allTechnologies]);

  const totalItems = filteredTechnologies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = filteredTechnologies.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    setCurrentPage(1);
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex justify-center items-center">
        <div className="p-8 bg-white rounded-xl shadow-2xl border-l-4 border-red-500">
          <p className="text-xl font-semibold text-red-600">
            Error loading data:
          </p>
          <p className="mt-2 text-lg text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen pb-16">
      <div className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Rate a Technology" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-extrabold mb-3 flex items-center">
            Trending Technologies
          </h1>
          <p className="text-gray-500 text-xl max-w-3xl">
            Explore, rate, and share your opinions on the most influential
            technologies shaping the industry, from AI to frontend frameworks.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-10">
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 flex flex-wrap justify-between items-center gap-4">
          <p className="text-lg font-semibold text-gray-700 hidden sm:block">
            {totalItems} Technologies found.
          </p>
          <div className="w-full sm:w-auto grow sm:grow-0">
            <Input
              type="text"
              placeholder="Search technology..."
              value={searchTerm}
              onChange={handleSearch}
              className={""}
            />
          </div>
        </div>
      </div>

      {/* --- Technology Grid --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {currentItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentItems.map((tech, index) => (
              <Link
                href={`/technology/${tech.slug ?? generateSlug(tech.name)}`}
                key={index + 1}
              >
                <TechCard tech={tech} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl shadow-xl border border-gray-100">
            <Code className="w-12 h-12 text-gray-400 mx-auto" />
            <p className="mt-4 text-2xl font-semibold text-gray-800">
              No results found.
            </p>
            <p className="mt-2 text-gray-500">
              We could not find any technologies matching your search term:{" "}
              {`"
              ${searchTerm}"`}
            </p>
          </div>
        )}

        {totalItems > itemsPerPage && (
          <ClientPaginationBar
            pageCount={totalPages}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
}

export default RateTechnologyPage;

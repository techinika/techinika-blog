"use client";

import Loading from "@/app/loading";
import { generateSlug } from "@/lib/utils";
import { Code, Cpu, Search, X } from "lucide-react";
import { useEffect, useMemo, useState, ChangeEvent } from "react";
import Link from "next/link";
import { TrendingTechnology } from "@/types/technology";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { TechCard } from "@/components/parts/technologies/OneTechCard";
import { CustomPagination } from "@/components/parts/miscelaneous/Pagination";

interface RateTechnologyPageProps {
  initialTechnologies?: TrendingTechnology[];
}

function RateTechnologyPage({ initialTechnologies }: RateTechnologyPageProps) {
  const [allTechnologies, setAllTechnologies] = useState<TrendingTechnology[]>(
    initialTechnologies ?? [],
  );
  const [loading, setLoading] = useState(initialTechnologies === undefined);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 12;

  useEffect(() => {
    if (initialTechnologies !== undefined) {
      setAllTechnologies(initialTechnologies);
      setLoading(false);
      return;
    }

    const fetchTech = async () => {
      try {
        const data = await getTrendingTechnologies();
        setAllTechnologies(data ?? []);
      } catch (err) {
        console.error("Failed to fetch technologies:", err);
        setError("Failed to load technologies. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchTech();
  }, [initialTechnologies]);

  const filteredTechnologies = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return allTechnologies;

    return allTechnologies.filter(
      (tech) =>
        tech.name.toLowerCase().includes(query) ||
        (tech.description ?? "").toLowerCase().includes(query),
    );
  }, [searchTerm, allTechnologies]);

  const totalItems = filteredTechnologies.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const indexOfLastItem = safePage * itemsPerPage;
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
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50/60 p-8 flex justify-center items-center">
        <div className="p-8 bg-white rounded-2xl shadow-xs border border-slate-200 text-center max-w-md">
          <p className="text-lg font-bold text-red-600">Error loading data</p>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/60 text-slate-900 min-h-screen pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Cpu size={14} /> Technology Index
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 tracking-tight">
                Trending Technologies
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Explore community ratings, real-world practicality scores, and
                coverage of influential frameworks, tools, and platforms.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {allTechnologies.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Technologies
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <section
          aria-label="Search technologies"
          className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              aria-label="Search technology"
              placeholder="Search frameworks, AI tools, databases..."
              className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              value={searchTerm}
              onChange={handleSearch}
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
            Showing {totalItems}{" "}
            {totalItems === 1 ? "technology" : "technologies"}
          </p>
        </section>

        {currentItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentItems.map((tech) => (
              <Link
                href={`/technology/${tech.slug ?? generateSlug(tech.name)}`}
                key={tech.id || tech.slug || tech.name}
                className="block h-full"
              >
                <TechCard tech={tech} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 px-6">
            <Code className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900">
              No technologies matched
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              We could not find any technologies matching &ldquo;{searchTerm}&rdquo;.
            </p>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-primary transition-colors"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {totalItems > itemsPerPage && (
          <CustomPagination
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            currentPage={safePage}
            onPageChange={handlePageChange}
          />
        )}
      </main>
    </div>
  );
}

export default RateTechnologyPage;

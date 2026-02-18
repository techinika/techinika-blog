"use client";

import { Button } from "@/components/ui/button";
import { useMemo } from "react";

const range = (start: number, end: number) => {
  const length = end - start + 1;
  return Array.from({ length }, (_, i) => start + i);
};

const PaginationItem = ({
  page,
  currentPage,
  onPageChange,
}: {
  page: number;
  currentPage: number;
  onPageChange: (pageNumber: number) => void;
}) => {
  const isActive = page === currentPage;

  return (
    <Button
      size={"lg"}
      onClick={() => onPageChange(page)}
      className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg 
                  ${
                    isActive
                      ? "bg-primary text-white shadow-md"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }
                  focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2`}
    >
      {page}
    </Button>
  );
};

export const CustomPagination = ({
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
}: {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  onPageChange: (pageNumber: number) => void;
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const PAGE_LIMIT = 3;

  const pageRange = useMemo(() => {
    if (totalPages <= 1) return [];

    const startPage =
      Math.floor((currentPage - 1) / PAGE_LIMIT) * PAGE_LIMIT + 1;

    const endPage = Math.min(totalPages, startPage + PAGE_LIMIT - 1);

    return range(startPage, endPage);
  }, [totalPages, currentPage]);

  const lastVisiblePage = pageRange[pageRange.length - 1] || 0;

  const nextBlockStartPage = lastVisiblePage + 1;

  const showBlockNavigation = lastVisiblePage < totalPages;

  return (
    <nav className="flex flex-col sm:flex-row justify-center items-center w-full mx-auto p-4 space-y-4 sm:space-y-0">
      <div className="flex flex-wrap justify-center space-x-2 gap-3">
        <Button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          size="lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 mr-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Previous
        </Button>

        {pageRange.map((page) => (
          <PaginationItem
            key={page}
            page={page}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        ))}

        {showBlockNavigation && (
          <>
            <Button
              onClick={() => onPageChange(nextBlockStartPage)}
              className="text-primary bg-blue-50 border border-blue-200 hover:bg-blue-100 hidden sm:block"
              size="lg"
            >
              <span className="text-gray-500 ml-1">...</span>
            </Button>

            <span className="px-1 py-2 text-gray-500 hidden sm:block">|</span>

            <Button
              onClick={() => onPageChange(totalPages)}
              className="flex items-center text-gray-700 bg-white border border-gray-300 hover:bg-gray-100"
              size="lg"
            >
              {totalPages}
            </Button>
          </>
        )}

        {/* Next Page Button */}
        <Button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          size="lg"
        >
          Next
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 ml-1"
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
        </Button>
      </div>
      <div className="text-sm text-gray-500 mt-2 sm:mt-0 sm:ml-4">
        Page {currentPage} of {totalPages}
      </div>
    </nav>
  );
};

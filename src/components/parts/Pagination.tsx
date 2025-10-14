"use client";

import { useMemo } from "react";
import { Button } from "../ui/button";
import { useTranslations } from "next-intl";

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
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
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
  const maxPageItems = 5;
  const t = useTranslations("HomePage");

  const pageRange = useMemo(() => {
    let startPage = Math.max(1, currentPage - Math.floor(maxPageItems / 2));
    const endPage = Math.min(totalPages, startPage + maxPageItems - 1);

    // Adjust start page if the range hits the end
    if (endPage === totalPages) {
      startPage = Math.max(1, endPage - maxPageItems + 1);
    }

    return range(startPage, endPage);
  }, [totalPages, currentPage, maxPageItems]);

  return (
    <nav className="flex justify-center my-6 items-center w-full mx-auto">
      <div className="flex space-x-2">
        <Button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center"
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
          {t("Previous")}
        </Button>

        {pageRange[0] > 1 && (
          <>
            <PaginationItem
              page={1}
              currentPage={currentPage}
              onPageChange={onPageChange}
            />
            <span className="px-3 py-2 text-gray-500">...</span>
          </>
        )}

        {pageRange.map((page) => (
          <PaginationItem
            key={page}
            page={page}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        ))}

        {pageRange[pageRange.length - 1] < totalPages && (
          <>
            <span className="px-3 py-2 text-gray-500">...</span>
            <PaginationItem
              page={totalPages}
              currentPage={currentPage}
              onPageChange={onPageChange}
            />
          </>
        )}

        <Button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center"
          size="lg"
        >
          {t("Next")}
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
    </nav>
  );
};

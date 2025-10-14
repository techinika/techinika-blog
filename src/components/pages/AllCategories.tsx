"use client";

import Loading from "@/app/loading";
import { generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET";
import { Category } from "@/types/article";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const t = useTranslations("Pages");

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
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data as Category[]);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
        setError("Failed to load categories. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 sm:p-8">
        <div className="text-red-600 font-bold text-center">{error}</div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 sm:p-8">
        <div className="text-gray-500 text-center">
          {t("No categories found.")}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 flex items-center justify-center">
      <div className="w-full container rounded-xl p-3 sm:p-10">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center">
          {t("Article Categories")}
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <Link
              href={`/categories/${generateSlug(category?.name)}`}
              key={category.id}
            >
              <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl p-8 border border-gray-200 shadow-md hover:shadow-xl hover:bg-indigo-50 transition-all transform hover:-translate-y-1">
                <div className="text-5xl text-indigo-500 mb-4">{"📚"}</div>
                <h2 className="text-xl font-bold text-gray-800 mb-1 text-center">
                  {category?.name}
                </h2>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

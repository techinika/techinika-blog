"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";

import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { FeaturedStartup } from "@/types/company";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function FeaturedStartupBlock() {
  const [startup, setStartup] = useState<FeaturedStartup | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStartup = async () => {
      try {
        const data = await getFeaturedStartups();
        if (data && data.length > 0) {
          setStartup(data[Math.ceil(Math.random() * data.length)]);
        } else {
          setStartup(null);
        }
      } catch (err) {
        console.error("Failed to fetch featured company:", err);
        setError("Failed to load featured company data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStartup();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
        <Separator className="my-4" />
        <div className="flex gap-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg text-red-500">
        <h3 className="text-xl font-bold mb-2">Featured Company</h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center text-center">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <Award className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-bold mb-1">No Startup Featured Today</h3>
        <p className="text-sm text-gray-600">
          Check back soon to see which startup we are highlighting next!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center  space-x-2 mb-2">
        <h3 className="text-xl font-bold">{startup.name}</h3>
        <Badge className="bg-primary">Featured Company</Badge>
      </div>
      <p className="text-gray-600 mb-4 text-sm">
        {startup.description.slice(0, 150)}
        {startup.description.length > 150 ? "..." : ""}
      </p>
      <Separator className="my-4" />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
        <Link
          key={startup?.id}
          href={`/companies/${startup?.slug}`}
          className="flex items-center text-primary hover:underline transition-colors font-bold"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ArrowUpRight className="h-3 w-3 mr-1" />
          Learn More
        </Link>
      </div>
    </div>
  );
}

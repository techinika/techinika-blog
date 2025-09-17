// components/header.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { getCategories } from "@/supabase/crud/GET";
import { Category } from "@/types/article";
import { generateSlug } from "@/lib/utils";

export function Header() {
  const [categories, setCategories] = useState<Category[]>([
    {
      id: "all",
      created_at: "",
      lang: "english",
      name: "All",
    },
  ]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const fetchedCategories = await getCategories();
        setCategories([
          { id: "all", created_at: "", lang: "english", name: "All" },
          ...fetchedCategories.map((cat) => ({
            ...cat,
            lang: (cat as Category).lang ?? "english",
          })),
        ]);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  return (
    <header className="py-4 px-2 border-b">
      <div className="container mx-auto flex justify-between items-center px-4">
        {/* Left-aligned items: Logo and Navigation */}
        <div className="flex items-center gap-5">
          <Link href="/" className="text-xl font-bold">
            Techinika
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-sm hover:text-gray-600">
              Home
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-sm font-bold p-0 h-auto"
                >
                  Blog <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {categories.map((category) => (
                  <DropdownMenuItem key={category.name} asChild>
                    <Link href={`/categories/${generateSlug(category?.name)}`}>
                      {category.name}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {/* Submit an Article Link */}
            <Link
              href="/submit-article"
              className="text-sm hover:text-gray-600"
            >
              Submit an Article
            </Link>
          </nav>
        </div>

        {/* Right-aligned items: Language, Sign In, Free Trial */}
        <div className="flex items-center space-x-2">
          {/* Language Switcher Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Globe className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link href="#" locale="en">
                  English
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="#" locale="rw">
                  Kinyarwanda
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Action Buttons */}
          <Link href="https://admin.techinika.com">
            <Button variant="ghost">Sign in</Button>
          </Link>
          <Link href="https://buymeacoffee.com/techinika" target="_blank">
            <Button>Buy us a Coffee</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

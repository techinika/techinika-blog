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

const categories = [
  { name: "Latest", href: "/blog" },
  { name: "Tutorials", href: "/blog/categories/tutorials" },
  { name: "Launches", href: "/blog/categories/launches" },
  { name: "Features", href: "/blog/categories/features" },
  { name: "Announcements", href: "/blog/categories/announcements" },
];

export function Header() {
  return (
    <header className="py-4 border-b">
      <div className="container mx-auto flex justify-between items-center px-4">
        {/* Left-aligned items: Logo and Navigation */}
        <div className="flex items-center space-x-8">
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
                    <Link href={category.href}>{category.name}</Link>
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
          <Button variant="ghost">Sign in</Button>
          <Button>Start a Free Trial</Button>
        </div>
      </div>
    </header>
  );
}

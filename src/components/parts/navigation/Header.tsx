"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronDown,
  Menu,
  X,
  BookOpen,
  Zap,
  Compass,
  Send,
  LogIn,
  Coffee,
  Book,
  Search,
  LayoutGrid,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { generateSlug } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { getCategories } from "@/supabase/crud/GET/category";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { GoogleTranslate } from "@/components/ui/GoogleTranslate";

export const mainNavItems = [
  { name: "Home", href: "/", icon: BookOpen },
  { name: "Events", href: "/events", icon: Compass },
  { name: "Opportunities", href: "/opportunities", icon: Zap },
  { name: "Solutions Forum", href: "/solutions-forum", icon: Lightbulb },
  { name: "Contact Us", href: "/contact", icon: Send },
];

const DropdownMenu = ({
  trigger,
  content,
}: {
  trigger: (isOpen: boolean) => React.ReactNode;
  content: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (ref.current && target && !ref.current.contains(target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref]);

  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger(isOpen)}</div>
      {isOpen && (
        <div
          className="absolute z-50 mt-2 w-48 rounded-lg border border-gray-100 bg-white p-1 shadow-xl right-0 md:right-auto md:left-0"
          onClick={() => setIsOpen(false)}
        >
          {content}
        </div>
      )}
    </div>
  );
};

const DropdownMenuItem = ({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
}) => (
  <div
    onClick={onClick}
    className={`px-3 py-2 text-sm text-gray-700 rounded-md cursor-pointer hover:bg-blue-50 hover:text-primary ${className}`}
  >
    {children}
  </div>
);

export function TechinikaHeader() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([
    { id: "all", created_at: "", lang: "english", name: "All" },
  ]);
  const headerRef = useRef<HTMLDivElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const fetchedCategories = await getCategories();
        setCategories([
          ...fetchedCategories.map((cat) => ({
            ...cat,
            lang: "english",
          })),
        ]);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeMobileMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileMenuOpen, closeMobileMenu]);

  return (
    <header
      ref={headerRef}
      className="sticky z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm"
      style={{ top: "var(--banner-height, 0px)", marginTop: "var(--banner-height, 0px)" }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center gap-1 sm:gap-2">
        <div className="flex items-center gap-3 lg:gap-8 min-w-0 flex-shrink">
          <Link
            href={"/"}
            className="text-xl sm:text-2xl font-extrabold text-primary cursor-pointer tracking-tight whitespace-nowrap"
          >
            Techinika
          </Link>

          <nav className="hidden md:flex items-center gap-2 lg:gap-4 xl:gap-6 text-gray-700 flex-1 min-w-0">
            {mainNavItems.slice(0, 1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium hover:text-primary cursor-pointer transition whitespace-nowrap"
              >
                {item.name}
              </Link>
            ))}

            <DropdownMenu
              trigger={(isOpen: boolean) => (
                <Button
                  variant="ghost"
                  className="text-sm font-medium p-0 h-auto flex items-center hover:bg-transparent hover:text-primary"
                >
                  Blog{" "}
                  <ChevronDown
                    className={`ml-1 h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </Button>
              )}
              content={
                <>
                  <DropdownMenuItem
                    onClick={() => router.push("/categories/all")}
                  >
                    All Posts
                  </DropdownMenuItem>
                  <div className="border-t my-1"></div>
                  <p className="text-xs text-gray-400 px-3 pt-1 pb-0.5 font-bold uppercase">
                    Categories
                  </p>
                  {categories.slice(0, 5).map((category) => (
                    <DropdownMenuItem
                      key={category.name}
                      onClick={() =>
                        router.push(
                          `/categories/${generateSlug(category?.name)}`,
                        )
                      }
                    >
                      {category.name}
                    </DropdownMenuItem>
                  ))}
                </>
              }
            />

            {mainNavItems.slice(1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium hover:text-primary cursor-pointer transition whitespace-nowrap"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2 shrink-0">
          <Link href="/search">
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-600 hover:bg-gray-100 h-9 w-9 sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>

          <NotificationBell />

          <div className="hidden lg:block">
            <GoogleTranslate />
          </div>

          <div className="hidden lg:flex items-center gap-1.5">
            <Link href={"https://auth.techinika.com"} target="_blank">
              <Button
                variant="ghost"
                size="sm"
                className="whitespace-nowrap text-xs lg:text-sm"
              >
                <LogIn className="h-4 w-4 mr-1" /> Sign in
              </Button>
            </Link>
            <Link href={"https://agaseke.me/techinika"} target="_blank">
              <Button
                size="sm"
                className="whitespace-nowrap text-xs lg:text-sm"
              >
                <Coffee className="h-4 w-4 mr-1" /> Support
              </Button>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden text-gray-700 hover:bg-gray-100 h-9 w-9 sm:h-10 sm:w-10"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            ) : (
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            )}
          </Button>
        </div>
      </div>

      <div
        className={`md:hidden absolute top-full left-0 w-full bg-white border-b border-gray-200 shadow-lg overflow-y-auto transition-all duration-300 ease-in-out ${
          isMobileMenuOpen
            ? "max-h-[85vh] opacity-100 visible"
            : "max-h-0 opacity-0 invisible"
        }`}
      >
        <nav className="flex flex-col p-4 pb-6 space-y-1">
          {mainNavItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={closeMobileMenu}
              className="flex items-center px-3 py-3 text-base text-gray-800 rounded-lg hover:bg-blue-50 hover:text-primary transition font-bold"
            >
              <item.icon className="h-5 w-5 mr-3 text-primary shrink-0" />
              {item.name}
            </Link>
          ))}

          <Link
            href={"/categories/all"}
            onClick={closeMobileMenu}
            className="flex items-center px-3 py-3 text-base font-medium text-gray-800 rounded-lg hover:bg-blue-50 hover:text-primary transition"
          >
            <Book className="h-5 w-5 mr-3 text-primary shrink-0" />
            All Posts
          </Link>

          <div className="pt-4 mt-2 border-t border-gray-100">
            <div className="flex items-center justify-between px-3 mb-1">
              <p className="text-sm font-bold text-gray-500 uppercase">
                Blog Categories
              </p>
              <Link
                href="/categories/all"
                onClick={closeMobileMenu}
                className="text-xs text-primary font-medium hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1 mt-2">
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.name}
                  href={`/categories/${generateSlug(category?.name)}`}
                  onClick={closeMobileMenu}
                  className="flex items-center px-3 py-2.5 text-sm text-gray-700 rounded-lg hover:bg-blue-50 hover:text-primary transition"
                >
                  <LayoutGrid className="h-3.5 w-3.5 mr-2 text-gray-400 shrink-0" />
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-gray-100 space-y-2">
            <div className="px-3 block sm:hidden">
              <GoogleTranslate />
            </div>
            <Link
              href={"https://auth.techinika.com"}
              target="_blank"
              onClick={closeMobileMenu}
            >
              <Button
                variant="outline"
                className="flex items-center justify-center w-full py-5"
              >
                <LogIn className="h-4 w-4 mr-2" /> Sign in
              </Button>
            </Link>
            <Link
              href="https://agaseke.me/techinika"
              target="_blank"
              onClick={closeMobileMenu}
            >
              <Button className="flex items-center justify-center w-full py-5">
                <Coffee className="h-4 w-4 mr-2" /> Support Our Work
              </Button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

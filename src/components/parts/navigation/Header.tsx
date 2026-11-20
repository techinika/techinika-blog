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
  Coffee,
  Book,
  Search,
  LayoutGrid,
  Lightbulb,
  ArrowRight,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET/category";
import { Button } from "@/components/ui/button";
import { GoogleTranslate } from "@/components/ui/GoogleTranslate";

export const mainNavItems = [
  { name: "Home", href: "/", icon: BookOpen },
  { name: "Events", href: "/events", icon: Compass },
  { name: "Opportunities", href: "/opportunities", icon: Zap },
  { name: "Forum", href: "/solutions-forum", icon: Lightbulb },
  { name: "Contact Us", href: "/contact", icon: Send },
];

export function TechinikaHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [categories, setCategories] = useState([
    { id: "all", created_at: "", lang: "english", name: "All" },
  ]);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const megaMenuRef = useRef<HTMLDivElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const fetchedCategories = await getCategories();
        setCategories(
          fetchedCategories.map((cat) => ({
            ...cat,
            lang: "english",
          })),
        );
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

  useEffect(() => {
    if (!isMegaOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        megaMenuRef.current &&
        !megaMenuRef.current.contains(e.target as Node)
      ) {
        setIsMegaOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMegaOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMegaOpen]);

  const megaCategories = categories
    .filter((cat) => cat.name.toLowerCase() !== "all")
    .slice(0, 8);

  return (
    <header
      ref={headerRef}
      className="sticky z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-sm"
      style={{
        top: "var(--banner-height, 0px)",
        marginTop: "var(--banner-height, 0px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center gap-1 sm:gap-2">
        <div className="flex items-center gap-4 lg:gap-8 min-w-0 shrink">
          <Link
            href="/"
            className="text-xl sm:text-2xl font-extrabold text-primary cursor-pointer tracking-tight whitespace-nowrap"
          >
            Techinika
          </Link>

          <nav className="hidden md:flex items-center gap-3 lg:gap-5 xl:gap-6 text-slate-700 flex-1 min-w-0">
            {mainNavItems.slice(0, 1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium hover:text-primary cursor-pointer transition whitespace-nowrap"
              >
                {item.name}
              </Link>
            ))}

            {/* Blog Mega Menu */}
            <div className="relative" ref={megaMenuRef}>
              <button
                type="button"
                aria-expanded={isMegaOpen}
                onClick={() => setIsMegaOpen((prev) => !prev)}
                className="text-sm font-medium flex items-center gap-1 text-slate-700 hover:text-primary transition whitespace-nowrap py-1 cursor-pointer"
              >
                <span>Blog</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isMegaOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              {isMegaOpen && (
                <div className="absolute left-0 top-full mt-3 w-[520px] lg:w-[620px] max-w-[90vw] rounded-2xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                  <div className="grid grid-cols-12">
                    {/* Categories Grid */}
                    <div className="col-span-7 p-5">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Explore Categories
                        </p>
                        <Link
                          href="/categories/all"
                          onClick={() => setIsMegaOpen(false)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View all
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {megaCategories.map((category) => (
                          <Link
                            key={category.id || category.name}
                            href={`/categories/${generateSlug(category.name)}`}
                            onClick={() => setIsMegaOpen(false)}
                            className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-blue-50/70 transition-colors"
                          >
                            <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-white border border-slate-200/70 flex items-center justify-center text-slate-500 group-hover:text-primary shrink-0 transition-colors">
                              <LayoutGrid size={13} />
                            </div>
                            <span className="text-sm font-semibold text-slate-800 group-hover:text-primary truncate">
                              {category.name}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Right Spotlight / Browse All */}
                    <div className="col-span-5 bg-slate-50 p-5 border-l border-slate-200/70 flex flex-col justify-between">
                      <div>
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-primary mb-3">
                          <Layers size={17} />
                        </div>
                        <h4 className="text-sm font-bold text-slate-950 mb-1.5">
                          Knowledge Hub
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed mb-4">
                          Browse all topics, deep-dives, startup stories, and
                          tech guides across Techinika.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Link
                          href="/categories/all"
                          onClick={() => setIsMegaOpen(false)}
                          className="w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-primary hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                        >
                          <span>All Categories & Posts</span>
                          <ArrowRight size={14} />
                        </Link>
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs font-medium text-slate-600">
                          <Link
                            href="/did-you-know"
                            onClick={() => setIsMegaOpen(false)}
                            className="hover:text-primary transition-colors"
                          >
                            Did You Know
                          </Link>
                          <Link
                            href="/companies"
                            onClick={() => setIsMegaOpen(false)}
                            className="hover:text-primary transition-colors"
                          >
                            Companies
                          </Link>
                          <Link
                            href="/technology"
                            onClick={() => setIsMegaOpen(false)}
                            className="hover:text-primary transition-colors"
                          >
                            Tech Radar
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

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
          <Link href="/search" aria-label="Search">
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600 hover:bg-slate-100 h-9 w-9 sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>

          <div className="lg:block">
            <GoogleTranslate />
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            <Link
              href="https://agaseke.me/techinika"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="sm" className="whitespace-nowrap text-xs lg:text-sm">
                <Coffee className="h-4 w-4 mr-1" /> Support
              </Button>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden text-slate-700 hover:bg-slate-100 h-9 w-9 sm:h-10 sm:w-10"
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
        className={`md:hidden pb-20 absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-lg overflow-y-auto transition-all duration-300 ease-in-out ${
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
              className="flex items-center px-3 py-3 text-base text-slate-800 rounded-lg hover:bg-blue-50 hover:text-primary transition font-bold"
            >
              <item.icon className="h-5 w-5 mr-3 text-primary shrink-0" />
              {item.name}
            </Link>
          ))}

          <Link
            href="/categories/all"
            onClick={closeMobileMenu}
            className="flex items-center px-3 py-3 text-base font-medium text-slate-800 rounded-lg hover:bg-blue-50 hover:text-primary transition"
          >
            <Book className="h-5 w-5 mr-3 text-primary shrink-0" />
            All Posts
          </Link>

          <div className="pt-4 mt-2 border-t border-slate-100">
            <div className="flex items-center justify-between px-3 mb-1">
              <p className="text-sm font-bold text-slate-500 uppercase">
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
              {megaCategories.slice(0, 6).map((category) => (
                <Link
                  key={category.name}
                  href={`/categories/${generateSlug(category?.name)}`}
                  onClick={closeMobileMenu}
                  className="flex items-center px-3 py-2.5 text-sm text-slate-700 rounded-lg hover:bg-blue-50 hover:text-primary transition"
                >
                  <LayoutGrid className="h-3.5 w-3.5 mr-2 text-slate-400 shrink-0" />
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-2 flex flex-col gap-2 border-t border-slate-100">
            <Link
              href="https://agaseke.me/techinika"
              target="_blank"
              rel="noopener noreferrer"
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

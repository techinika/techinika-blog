"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  BookOpen,
  Zap,
  Compass,
  Send,
  Coffee,
  Search,
  LayoutGrid,
  Lightbulb,
  ArrowRight,
  Layers,
  Building,
  Cpu,
  Sparkles,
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
  const [mobileView, setMobileView] = useState<"main" | "blog">("main");
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [categories, setCategories] = useState([
    { id: "all", created_at: "", lang: "english", name: "All" },
  ]);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const megaButtonRef = useRef<HTMLButtonElement | null>(null);
  const megaPanelRef = useRef<HTMLDivElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
    setMobileView("main");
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
        closeMobileMenu();
      } else {
        setIsMegaOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [closeMobileMenu]);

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
      const target = e.target as Node;
      const clickedButton = megaButtonRef.current?.contains(target);
      const clickedPanel = megaPanelRef.current?.contains(target);
      if (!clickedButton && !clickedPanel) {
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

  const megaCategories = categories.filter(
    (cat) => cat.name.toLowerCase() !== "all",
  );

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

            {/* Blog Mega Menu Trigger */}
            <button
              ref={megaButtonRef}
              type="button"
              aria-expanded={isMegaOpen}
              onClick={() => setIsMegaOpen((prev) => !prev)}
              className={`text-sm font-medium flex items-center gap-1 transition whitespace-nowrap py-1 cursor-pointer ${
                isMegaOpen ? "text-primary" : "text-slate-700 hover:text-primary"
              }`}
            >
              <span>Blog</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isMegaOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>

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
            onClick={() => {
              if (isMobileMenuOpen) {
                closeMobileMenu();
              } else {
                setMobileView("main");
                setIsMobileMenuOpen(true);
              }
            }}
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

      {/* Full-Width Desktop Mega Menu */}
      {isMegaOpen && (
        <div
          ref={megaPanelRef}
          className="hidden md:block absolute left-0 right-0 top-full z-50 px-3 sm:px-5 pt-2"
        >
          <div className="w-full max-w-[96vw] mx-auto rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="grid grid-cols-12">
              <div className="col-span-8 lg:col-span-9 p-6 lg:p-8">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Explore Blog Topics
                    </p>
                    <h3 className="text-lg font-bold text-slate-950 mt-0.5">
                      Browse by Category
                    </h3>
                  </div>
                  <Link
                    href="/categories/all"
                    onClick={() => setIsMegaOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    View all categories <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                  {megaCategories.slice(0, 16).map((category) => (
                    <Link
                      key={category.id || category.name}
                      href={`/categories/${generateSlug(category.name)}`}
                      onClick={() => setIsMegaOpen(false)}
                      className="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50/80 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <LayoutGrid size={14} />
                      </div>
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-primary truncate">
                        {category.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-4 lg:col-span-3 bg-slate-50 p-6 lg:p-7 border-l border-slate-200/80 flex flex-col justify-between gap-6">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-primary mb-3.5 shadow-xs">
                    <Layers size={18} />
                  </div>
                  <h4 className="text-base font-bold text-slate-950 mb-1.5">
                    Knowledge Hub
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Explore every published story, ecosystem directory, tech
                    rating, and trivia across Techinika.
                  </p>

                  <div className="space-y-1.5">
                    <Link
                      href="/did-you-know"
                      onClick={() => setIsMegaOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-white hover:text-primary transition-colors"
                    >
                      <Sparkles size={14} className="text-amber-500 shrink-0" />
                      <span>Did You Know Facts</span>
                    </Link>
                    <Link
                      href="/companies"
                      onClick={() => setIsMegaOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-white hover:text-primary transition-colors"
                    >
                      <Building size={14} className="text-primary shrink-0" />
                      <span>Ecosystem Companies</span>
                    </Link>
                    <Link
                      href="/technology"
                      onClick={() => setIsMegaOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-white hover:text-primary transition-colors"
                    >
                      <Cpu size={14} className="text-emerald-600 shrink-0" />
                      <span>Trending Technologies</span>
                    </Link>
                  </div>
                </div>

                <Link
                  href="/categories/all"
                  onClick={() => setIsMegaOpen(false)}
                  className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-primary hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <span>All Categories &amp; Posts</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer + Dedicated Blog Sub-Panel */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-lg overflow-y-auto transition-all duration-300 ease-in-out ${
          isMobileMenuOpen
            ? "max-h-[85vh] opacity-100 visible"
            : "max-h-0 opacity-0 invisible"
        }`}
      >
        {mobileView === "main" ? (
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col p-4 pb-8 space-y-1"
          >
            {mainNavItems.slice(0, 1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={closeMobileMenu}
                className="flex items-center px-3 py-3 text-base text-slate-900 rounded-xl hover:bg-blue-50 hover:text-primary transition font-bold"
              >
                <item.icon className="h-5 w-5 mr-3 text-primary shrink-0" />
                {item.name}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setMobileView("blog")}
              className="w-full flex items-center justify-between px-3 py-3 text-base text-slate-900 rounded-xl hover:bg-blue-50 hover:text-primary transition font-bold text-left"
            >
              <span className="flex items-center">
                <Layers className="h-5 w-5 mr-3 text-primary shrink-0" />
                Blog &amp; Categories
              </span>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </button>

            {mainNavItems.slice(1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={closeMobileMenu}
                className="flex items-center px-3 py-3 text-base text-slate-900 rounded-xl hover:bg-blue-50 hover:text-primary transition font-bold"
              >
                <item.icon className="h-5 w-5 mr-3 text-primary shrink-0" />
                {item.name}
              </Link>
            ))}

            <div className="pt-4 mt-2 flex flex-col gap-2 border-t border-slate-100">
              <Link
                href="https://agaseke.me/techinika"
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobileMenu}
              >
                <Button className="flex items-center justify-center w-full py-5 rounded-xl">
                  <Coffee className="h-4 w-4 mr-2" /> Support Our Work
                </Button>
              </Link>
            </div>
          </nav>
        ) : (
          <div className="p-4 pb-8 space-y-5 bg-slate-50/70">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setMobileView("main")}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:text-primary transition-colors py-1"
              >
                <ChevronLeft size={18} />
                Back to Menu
              </button>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Blog Hub
              </span>
            </div>

            <Link
              href="/categories/all"
              onClick={closeMobileMenu}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-primary text-white font-semibold text-sm shadow-xs"
            >
              <span className="flex items-center gap-2.5">
                <Layers size={16} />
                All Categories &amp; Posts
              </span>
              <ArrowRight size={16} />
            </Link>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2.5 px-1">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-2">
                {megaCategories.map((category) => (
                  <Link
                    key={category.id || category.name}
                    href={`/categories/${generateSlug(category.name)}`}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-800 hover:border-primary hover:text-primary transition-colors"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/80">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2.5 px-1">
                More to Explore
              </p>
              <div className="grid grid-cols-1 gap-2">
                <Link
                  href="/did-you-know"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-3.5 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-800"
                >
                  <Sparkles size={15} className="text-amber-500 shrink-0" />
                  Did You Know Facts
                </Link>
                <Link
                  href="/companies"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-3.5 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-800"
                >
                  <Building size={15} className="text-primary shrink-0" />
                  Ecosystem Companies
                </Link>
                <Link
                  href="/technology"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-3.5 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-800"
                >
                  <Cpu size={15} className="text-emerald-600 shrink-0" />
                  Trending Technologies
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

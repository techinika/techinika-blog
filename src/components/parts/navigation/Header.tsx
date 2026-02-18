"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  Globe,
  Menu,
  X,
  BookOpen,
  Zap,
  Compass,
  Send,
  LogIn,
  Coffee,
  Book,
} from "lucide-react";
import Link from "next/link";
import { generateSlug } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { getCategories } from "@/supabase/crud/GET/category";
import { Button } from "@/components/ui/button";

export const mainNavItems = [
  { name: "Home", href: "/", icon: BookOpen },
  { name: "Events", href: "/events", icon: Compass },
  { name: "Opportunities", href: "/opportunities", icon: Zap },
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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <Link
            href={"/"}
            className="text-2xl font-extrabold text-primary cursor-pointer tracking-tight"
          >
            Techinika
          </Link>

          <nav className="hidden md:flex items-center space-x-6 text-gray-700">
            {mainNavItems.slice(0, 1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium hover:text-primary cursor-pointer transition"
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
                className="text-sm font-medium hover:text-primary cursor-pointer transition"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          <DropdownMenu
            trigger={() => (
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-600 hover:bg-gray-100"
              >
                <Globe className="h-5 w-5" />
              </Button>
            )}
            content={
              <>
                <DropdownMenuItem
                  onClick={() => console.log("Set locale to en")}
                >
                  English (en)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => console.log("Set locale to rw")}
                >
                  Kinyarwanda (rw)
                </DropdownMenuItem>
              </>
            }
          />

          <div className="hidden items-center justify-center gap-3 md:flex space-x-2">
            <Link href={"https://auth.techinika.com"} target="_blank">
              <Button
                variant="ghost"
                className="flex items-center justify-center gap-2"
              >
                <LogIn className="h-4 w-4 mr-1" /> Sign in
              </Button>
            </Link>
            <Link href={"https://agaseke.me/techinika"} target="_blank">
              <Button className="flex items-center justify-center gap-2">
                <Coffee className="h-4 w-4 mr-1" /> Support Our Work
              </Button>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-gray-700 hover:bg-gray-100"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-[52px] left-0 w-full h-auto pb-4 bg-white border-b border-gray-200 shadow-lg animate-fade-in-down">
          <nav className="flex flex-col p-4 space-y-2">
            {mainNavItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center px-3 py-2 text-base text-gray-800 rounded-lg hover:bg-blue-50 hover:text-primary transition font-bold`}
              >
                <item.icon className="h-5 w-5 mr-3 text-primary" />
                {item.name}
              </Link>
            ))}

            <Link
              href={`/categories/all`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center px-3 py-2 text-base font-medium text-gray-800 rounded-lg hover:bg-blue-50 hover:text-primary transition"
            >
              <Book className="h-5 w-5 mr-3 text-primary" />
              All Posts
            </Link>

            <div className="pt-4 mt-2 border-t border-gray-100">
              <p className="text-sm font-bold text-gray-500 px-3 mb-1 uppercase">
                Blog Categories
              </p>
              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category.name}
                  href={`/categories/${generateSlug(category?.name)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-blue-50 hover:text-primary transition ml-4"
                >
                  - {category.name}
                </Link>
              ))}
            </div>

            <div className="pt-4 mt-2 border-t border-gray-100 flex flex-col space-y-2">
              <Link
                href={"https://auth.techinika.com"}
                target="_blank"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Button
                  variant="ghost"
                  className=" flex items-center justify-center w-full"
                >
                  <LogIn className="h-4 w-4 mr-2" /> Sign in
                </Button>
              </Link>
              <Link
                href="https://agaseke.me/techinika"
                target="_blank"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Button className=" flex items-center justify-center w-full">
                  <Coffee className="h-4 w-4 mr-2" /> Support Our Work
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}

      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/5"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
    </header>
  );
}

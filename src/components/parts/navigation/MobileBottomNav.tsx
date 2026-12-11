"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Calendar,
  Briefcase,
  Lightbulb,
  Send,
} from "lucide-react";

const MOBILE_NAV_ITEMS = [
  {
    name: "Home",
    href: "/",
    icon: Home,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    name: "Events",
    href: "/events",
    icon: Calendar,
    isActive: (pathname: string) => pathname.startsWith("/events"),
  },
  {
    name: "Opportunities",
    href: "/opportunities",
    icon: Briefcase,
    isActive: (pathname: string) => pathname.startsWith("/opportunities"),
  },
  {
    name: "Forum",
    href: "/solutions-forum",
    icon: Lightbulb,
    isActive: (pathname: string) => pathname.startsWith("/solutions-forum"),
  },
  {
    name: "Contact",
    href: "/contact",
    icon: Send,
    isActive: (pathname: string) => pathname.startsWith("/contact"),
  },
];

export function MobileBottomNav() {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/companies/manage")) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_24px_-8px_rgba(15,23,42,0.08)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid grid-cols-5 items-stretch h-[60px] max-w-lg mx-auto">
        {MOBILE_NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 transition-colors duration-150 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 ${
                active
                  ? "text-primary font-semibold"
                  : "text-slate-500 hover:text-slate-900 font-medium"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-[2.5px] w-7 rounded-b-full bg-primary"
                />
              )}
              <Icon
                className="w-[20px] h-[20px] shrink-0"
                strokeWidth={active ? 2.3 : 1.8}
              />
              <span className="text-[10px] leading-none tracking-[-0.01em] whitespace-nowrap truncate max-w-full">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

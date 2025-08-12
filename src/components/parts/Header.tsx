// components/header.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import Image from "next/image";

export function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/product", label: "Product" },
    { href: "/about", label: "About" },
    { href: "/pricing", label: "Pricing" },
    { href: "/docs", label: "Docs" },
    { href: "/blog", label: "Blog" },
  ];

  return (
    <header className="py-4">
      <div className="container mx-auto flex justify-between items-center px-4">
        <div className="flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Image src="/window.svg" alt="Techinika Logo" width={24} height={24} />
            <span className="text-xl font-bold">techinika</span>
          </Link>
          <nav className="ml-8 hidden md:flex space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm hover:text-gray-600 ${
                  pathname === link.href ? "font-bold text-primary" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">Sign in</Button>
          <Button>Start a Free Trial</Button>
        </div>
      </div>
    </header>
  );
}

// components/header.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="py-4 border-b">
      <div className="container mx-auto flex justify-between items-center px-4">
        <div className="flex items-center">
          <Link href="/" className="text-xl font-bold">
            techinika
          </Link>
          <nav className="ml-8 hidden md:flex space-x-4">
            <Link href="/product" className="text-sm hover:text-gray-600">
              Product
            </Link>
            <Link href="/about" className="text-sm hover:text-gray-600">
              About
            </Link>
            <Link href="/pricing" className="text-sm hover:text-gray-600">
              Pricing
            </Link>
            <Link href="/docs" className="text-sm hover:text-gray-600">
              Docs
            </Link>
            <Link href="/blog" className="text-sm font-bold text-primary">
              Blog
            </Link>
          </nav>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost">Sign in</Button>
          <Button>Start a Free Trial</Button>
        </div>
      </div>
    </header>
  );
}

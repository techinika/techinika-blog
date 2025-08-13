"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Twitter, Linkedin, Facebook } from "lucide-react";
import { addSubscriber } from "@/supabase/crud/INSERT";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // 'idle', 'loading', 'success', 'error'
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");

    if (!email) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    const { error } = await addSubscriber(email);

    if (error) {
      // Handle specific error codes from Supabase
      if ((error as { code?: string })?.code === "23505") {
        // Unique constraint violation for duplicate email
        setMessage("You are already subscribed!");
      } else {
        setMessage("An error occurred. Please try again.");
      }
      setStatus("error");
    } else {
      setMessage("Thank you for subscribing!");
      setStatus("success");
      setEmail(""); // Clear the input on success
    }
  };

  return (
    <footer className="bg-gray-50 border-t py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Column 1: Logo and Description */}
          <div className="lg:col-span-2">
            <Link href="/" className="text-xl font-bold text-gray-900">
              Techinika
            </Link>
            <p className="mt-4 text-sm text-gray-600 max-w-sm">
              A global voice for technology, startups, and innovation. Covering
              the latest trends, news, and know-how for a global audience.
            </p>
            <div className="mt-6 flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-500 hover:text-gray-900"
              >
                <Twitter className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-500 hover:text-gray-900"
              >
                <Linkedin className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-500 hover:text-gray-900"
              >
                <Facebook className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-gray-800">Quick Links</h4>
            <nav className="mt-4 space-y-2">
              <Link
                href="/about"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                About
              </Link>
              <Link
                href="/pricing"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Pricing
              </Link>
              <Link
                href="/docs"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Docs
              </Link>
              <Link
                href="/blog"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Blog
              </Link>
            </nav>
          </div>

          {/* Column 3: Categories */}
          <div>
            <h4 className="text-sm font-semibold text-gray-800">Categories</h4>
            <nav className="mt-4 space-y-2">
              <Link
                href="/categories/tutorials"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Tutorials
              </Link>
              <Link
                href="/categories/launches"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Launches
              </Link>
              <Link
                href="/categories/features"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Features
              </Link>
              <Link
                href="/categories/announcements"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Announcements
              </Link>
            </nav>
          </div>

          {/* Column 4: Newsletter Subscription */}
          <div className="md:col-span-4 lg:col-span-1">
            <h4 className="text-sm font-semibold text-gray-800">
              Stay Updated
            </h4>
            <p className="mt-4 text-sm text-gray-600">
              Subscribe to our newsletter to get the latest tech news delivered
              to your inbox.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="mt-4 flex flex-col space-y-2">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Your email address"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "loading"}
                  />
                </div>
                <Button
                  className="w-full"
                  type="submit"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "Subscribing..." : "Subscribe"}
                </Button>
                {message && (
                  <div
                    className={`mt-2 text-sm text-center font-semibold
                      ${
                        status === "success" ? "text-green-600" : "text-red-600"
                      }`}
                  >
                    {message}
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} Techinika. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

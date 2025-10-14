"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Twitter, Linkedin, Facebook } from "lucide-react";
import { addSubscriber } from "@/supabase/crud/INSERT";
import { Category } from "@/types/article";
import { getCategories } from "@/supabase/crud/GET";
import { generateSlug } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [categories, setCategories] = useState<Category[]>([
    {
      id: "all",
      created_at: "",
      lang: "english",
      name: "All",
    },
  ]);
  const [message, setMessage] = useState("");
  const t = useTranslations("Navigation");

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
        setMessage("Failed to load categories.");
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");

    if (!email) {
      setStatus("error");
      setMessage(t("Please enter a valid email address."));
      return;
    }

    const { error } = await addSubscriber(email);

    if (error) {
      // Handle specific error codes from Supabase
      if ((error as { code?: string })?.code === "23505") {
        // Unique constraint violation for duplicate email
        setMessage(t("You are already subscribed!"));
      } else {
        setMessage(t("An error occurred. Please try again."));
      }
      setStatus("error");
    } else {
      setMessage(t("Thank you for subscribing!"));
      setStatus("success");
      setEmail(""); // Clear the input on success
    }
  };

  return (
    <footer className="bg-gray-50 border-t py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <Link href="/" className="text-xl font-bold text-gray-900">
              Techinika
            </Link>
            <p className="mt-4 text-sm text-gray-600 max-w-sm">
              {t(
                "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience."
              )}
            </p>
            <div className="mt-6 flex space-x-2">
              <Link href="https://x.com/techinika">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-500 hover:text-gray-900"
                >
                  <Twitter className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="https://linkedin.com/company/techinika">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-500 hover:text-gray-900"
                >
                  <Linkedin className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="https://facebook.com/techinika">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-500 hover:text-gray-900"
                >
                  <Facebook className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-gray-800">
              {t("Quick Links")}
            </h4>
            <nav className="mt-4 space-y-2">
              <Link
                href="https://www.techinika.co.rw"
                target="_blank"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Company
              </Link>
              <Link
                href="https://www.securedot.tech"
                target="_blank"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                SecureDot
              </Link>
              <Link
                href="https://www.apprena.app"
                target="_blank"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                Apprena
              </Link>
              <Link
                href="/submit-article"
                className="block text-sm text-gray-600 hover:text-gray-900"
              >
                {t("Submit an Article")}
              </Link>
            </nav>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800">
              {t("Categories")}
            </h4>
            <nav className="mt-4 space-y-2">
              {categories?.slice(0, 5).map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${generateSlug(category.name)}`}
                  className="block text-sm text-gray-600 hover:text-gray-900"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </div>

          <div className="md:col-span-4 lg:col-span-1">
            <h4 className="text-sm font-semibold text-gray-800">
              {t("Stay Updated")}
            </h4>
            <p className="mt-4 text-sm text-gray-600">
              {t("Subscribe to our newsletter to get the latest tech news delivered to your inbox.")}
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
            &copy; 2020 - {new Date().getFullYear()} Techinika. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

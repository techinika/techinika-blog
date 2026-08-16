"use client";

import React from "react";
import {
  MapPin,
  User,
  Twitter,
  Github,
  Linkedin,
  Globe,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Author } from "@/types/users";

interface AuthorHeaderProps {
  author: Author | null;
}

const AuthorHeader = ({ author }: AuthorHeaderProps) => {
  if (!author) return null;

  return (
    <>
      <header className="bg-primary text-white pt-16 pb-32 shadow-2xl rounded-b-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-blue-300 flex items-center text-sm font-semibold mb-2">
            <User className="w-4 h-4 mr-1.5" /> AUTHOR PROFILE
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 tracking-tight">
            {author.name}
          </h1>
          {author.title && (
            <p className="text-lg text-blue-300">{author.title}</p>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 -mt-20 relative mb-5">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="flex flex-col items-center">
              {(author?.image?.url || author?.image_url) && (
                <Image
                  src={(author?.image?.url || author?.image_url) ?? ''}
                  alt={author.name}
                  width={96}
                  height={96}
                  className="w-24 h-24 rounded-full object-cover border-4 border-blue-200 shadow-md"
                />
              )}
              <div className="mt-4 flex space-x-3">
                {author?.x_handle && (
                  <Link
                    href={`https://x.com/${author?.x_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-primary transition"
                  >
                    <Twitter className="w-5 h-5" />
                  </Link>
                )}
                {author?.github_handle && (
                  <Link
                    href={`https://github.com/${author?.github_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-gray-800 transition"
                  >
                    <Github className="w-5 h-5" />
                  </Link>
                )}
                {author?.linkedin_handle && (
                  <Link
                    href={`${author?.linkedin_handle}`}
                    target="_blank"
                    className="text-gray-500 hover:text-gray-800 transition"
                  >
                    <Linkedin className="w-5 h-5" />
                  </Link>
                )}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 hidden md:block">
                {author?.name}
              </h2>
              <p className="text-gray-700 mb-4 italic leading-relaxed">
                {author?.bio}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm text-gray-500 font-medium">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1 text-primary" />
                  {author?.location}
                </div>
                {author?.external_link && (
                  <Link
                    href={author.external_link}
                    target="_blank"
                    className="flex items-center text-primary hover:text-primary transition"
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    Personal Portfolio
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AuthorHeader;

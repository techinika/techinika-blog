import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Author } from "@/types/users";
import { X, Github, Linkedin, Globe, User } from "lucide-react";

interface AuthorSectionProps {
  author: Author | null;
  isActive?: boolean;
}

export default function AuthorSection({
  author,
  isActive = true,
}: AuthorSectionProps) {
  if (!author || !isActive) {
    return (
      <section className="my-12 p-6 md:p-8 bg-gray-50 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <User size={16} className="text-gray-400" />
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            About the Author
          </span>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-gray-400">T</span>
          </div>
          <div className="text-center md:text-left">
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              Techinika Team
            </h3>
            <p className="text-gray-600 text-sm">
              The Techinika Team is composed of passionate writers and tech
              enthusiasts dedicated to bringing you the latest insights from the
              tech world.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const imageUrl = author.image?.url || author.image_url;

  return (
    <section className="my-12 p-6 md:p-8 bg-gray-50 rounded-2xl border border-gray-200">
      <div className="flex items-center gap-2 mb-6">
        <User size={16} className="text-gray-400" />
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          About the Author
        </span>
      </div>
      <div className="flex flex-col md:flex-row items-start gap-6">
        {/* Author Image */}
        <div className="flex-shrink-0">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={author.name}
              width={80}
              height={80}
              className="rounded-full object-cover w-20 h-20"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-2xl font-bold text-gray-400">
                {author.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Author Info */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
            <h3 className="text-xl font-bold text-gray-900">{author.name}</h3>
            {author.title && (
              <span className="text-sm text-gray-500">{author.title}</span>
            )}
          </div>

          {author.bio && (
            <p className="text-gray-600 text-sm mb-4 leading-relaxed">
              {author.bio}
            </p>
          )}

          {/* Social Links */}
          <div className="flex items-center gap-3">
            {author.x_handle && (
              <Link
                href={`https://x.com/${author.x_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-900 transition-colors"
                aria-label="X (Twitter)"
              >
                <X size={18} />
              </Link>
            )}
            {author.github_handle && (
              <Link
                href={`https://github.com/${author.github_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-900 transition-colors"
                aria-label="GitHub"
              >
                <Github size={18} />
              </Link>
            )}
            {author.linkedin_handle && (
              <Link
                href={`${author.linkedin_handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-900 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </Link>
            )}
            {author.external_link && (
              <Link
                href={author.external_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-900 transition-colors"
                aria-label="Website"
              >
                <Globe size={18} />
              </Link>
            )}
          </div>

          {/* Link to author page */}
          {author.username && (
            <Link
              href={`/author/${author.username}`}
              className="inline-block mt-4 text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              View all articles by {author.name} →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

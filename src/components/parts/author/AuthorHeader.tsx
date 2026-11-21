import React from "react";
import { MapPin, User, Globe, BookOpen, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Author } from "@/types/users";
import { normalizeHttpUrl } from "@/lib/utils";

interface AuthorHeaderProps {
  author: Author | null;
  writtenCount?: number;
  contributedCount?: number;
}

const AuthorHeader = ({
  author,
  writtenCount = 0,
  contributedCount = 0,
}: AuthorHeaderProps) => {
  if (!author) return null;

  const avatarUrl = author?.image?.url || author?.image_url || "";
  const initials = (author.name || "T")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="bg-slate-950 text-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-6 max-w-3xl">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={author.name}
                  width={112}
                  height={112}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-extrabold text-blue-300">
                  {initials}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em]">
                <User className="w-3.5 h-3.5" />
                Author Profile
              </div>

              <div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                  {author.name}
                </h1>
                {author.title && (
                  <p className="text-base sm:text-lg text-blue-300 font-medium mt-1">
                    {author.title}
                  </p>
                )}
              </div>

              {author.bio && (
                <p className="text-slate-300 text-base leading-relaxed">
                  {author.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-slate-300">
                {author.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-400" />
                    {author.location}
                  </span>
                )}
                {author.x_handle && (
                  <Link
                    href={`https://x.com/${encodeURIComponent(author.x_handle.replace(/^@/, ""))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                  >
                    @{author.x_handle.replace(/^@/, "")}
                    <ExternalLink size={12} />
                  </Link>
                )}
                {author.github_handle && (
                  <Link
                    href={`https://github.com/${encodeURIComponent(author.github_handle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                  >
                    GitHub/{author.github_handle}
                    <ExternalLink size={12} />
                  </Link>
                )}
                {normalizeHttpUrl(author.linkedin_handle) && (
                  <Link
                    href={normalizeHttpUrl(author.linkedin_handle)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                  >
                    LinkedIn
                    <ExternalLink size={12} />
                  </Link>
                )}
                {normalizeHttpUrl(author.external_link) && (
                  <Link
                    href={normalizeHttpUrl(author.external_link)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-300 hover:text-white transition-colors font-medium"
                  >
                    <Globe className="w-4 h-4" />
                    Website
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                {writtenCount}
              </p>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <BookOpen size={12} /> Published
              </p>
            </div>
            {contributedCount > 0 && (
              <>
                <div className="w-px h-10 bg-slate-800" />
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                    {contributedCount}
                  </p>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Contributed
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AuthorHeader;

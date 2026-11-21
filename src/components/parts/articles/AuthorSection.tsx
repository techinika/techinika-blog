import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Author } from "@/types/users";
import { normalizeHttpUrl } from "@/lib/utils";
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
      <section className="my-10 p-6 sm:p-7 bg-slate-50/80 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-2 mb-4">
          <User size={14} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-[0.14em]">
            About the Author
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
            <span className="text-xl font-bold text-slate-600">T</span>
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold text-slate-950 mb-1">
              Techinika Team
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              The Techinika editorial team covers startups, digital innovation,
              and technology trends shaping Rwanda and Africa.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const imageUrl = author.image?.url || author.image_url;

  return (
    <section className="my-10 p-6 sm:p-7 bg-slate-50/80 rounded-2xl border border-slate-200/80">
      <div className="flex items-center gap-2 mb-5">
        <User size={14} className="text-slate-400" />
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-[0.14em]">
          About the Author
        </span>
      </div>
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <div className="shrink-0">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={author.name}
              width={72}
              height={72}
              referrerPolicy="no-referrer"
              className="rounded-full object-cover w-18 h-18 border border-slate-200"
            />
          ) : (
            <div className="w-18 h-18 rounded-full bg-slate-200 flex items-center justify-center">
              <span className="text-xl font-bold text-slate-600">
                {author.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-2.5 gap-y-0.5 mb-2">
            <h3 className="text-lg font-bold text-slate-950">{author.name}</h3>
            {author.title && (
              <span className="text-sm text-slate-500 font-medium">
                {author.title}
              </span>
            )}
          </div>

          {author.bio && (
            <p className="text-slate-600 text-sm mb-4 leading-relaxed">
              {author.bio}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              {author.x_handle && (
                <Link
                  href={`https://x.com/${encodeURIComponent(author.x_handle.replace(/^@/, ""))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                  aria-label="X (Twitter)"
                >
                  <X size={17} />
                </Link>
              )}
              {author.github_handle && (
                <Link
                  href={`https://github.com/${encodeURIComponent(author.github_handle)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                  aria-label="GitHub"
                >
                  <Github size={17} />
                </Link>
              )}
              {normalizeHttpUrl(author.linkedin_handle) && (
                <Link
                  href={normalizeHttpUrl(author.linkedin_handle)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={17} />
                </Link>
              )}
              {normalizeHttpUrl(author.external_link) && (
                <Link
                  href={normalizeHttpUrl(author.external_link)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-900 transition-colors"
                  aria-label="Website"
                >
                  <Globe size={17} />
                </Link>
              )}
            </div>

            {author.username && (
              <Link
                href={`/author/${author.username}`}
                className="text-sm text-primary hover:underline font-semibold"
              >
                More articles by {author.name} →
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

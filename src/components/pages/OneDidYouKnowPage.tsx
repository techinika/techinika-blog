"use client";

import React, { useEffect, useState } from "react";
import {
  Lightbulb,
  Calendar,
  ExternalLink,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import Loading from "@/app/loading";
import WhatsAppChannel from "../parts/WhatsAppChannel";
import { addSubscriber } from "@/supabase/crud/INSERT/subscribe";
import {
  getDidYouKnowBySlug,
  getRelatedDidYouKnows,
  RelatedDidYouKnow,
} from "@/supabase/crud/GET/did-you-know";
import { DidYouKnow } from "@/types/article";

export default function SingleFactPage({ slugString }: { slugString: string }) {
  const [latestArticles, setLatestArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [currentFact, setCurrentFact] = useState<DidYouKnow | null>(null);
  const [relatedFacts, setRelatedFacts] = useState<RelatedDidYouKnow[]>([]);

  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      const latest = await getLatestArticles();
      const currentFact = await getDidYouKnowBySlug(slugString);
      const related = await getRelatedDidYouKnows(slugString);
      setLatestArticles(latest ?? []);
      setCurrentFact(currentFact ?? null);
      setRelatedFacts(related);
      setLoading(false);
    };
    getData();
  }, [slugString]);

  const handleSubscribe = async (e: any) => {
    e.preventDefault();
    if (!email) {
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      setSubscribing(true);

      const result: any = await addSubscriber(email.trim().toLowerCase());

      if (result.error) {
        setMessage("Something went wrong. Please try again.");
      } else if (result.message) {
        setMessage(result.message);
        setEmail("");
      } else {
        setMessage("Subscribed successfully!");
        setEmail("");
      }
    } catch (err) {
      console.error(err);
      setMessage("Unexpected error. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <article className="lg:col-span-8 bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <Lightbulb size={12} /> DID YOU KNOW?
              </span>
              <span className="text-slate-400 text-sm flex items-center gap-1">
                <Calendar size={14} /> March 15, 2024
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black leading-tight mb-8 text-slate-900">
              {currentFact?.title}
            </h1>

            <div
              className="prose prose-slate prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: currentFact?.content ?? "" }}
            ></div>

            <div className="mt-12 p-6 bg-indigo-50 rounded-2xl border border-blue-100 italic text-primary">
              <span className="font-bold block not-italic mb-1 text-primary uppercase text-xs tracking-widest">
                Summary
              </span>
              "{currentFact?.summary}"
            </div>

            {currentFact?.link && (
              <Link
                href={currentFact?.link}
                target="_blank"
                className="mt-8 inline-flex items-center gap-2 text-primary font-bold hover:text-primary/80 group"
              >
                Explore official source
                <ExternalLink
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            )}
          </article>

          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-black mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-primary" />
                More Facts to Discover
              </h3>
              <div className="space-y-6">
                {relatedFacts.map((fact) => (
                  <Link
                    href={`/did-you-know/${fact?.slug}`}
                    key={fact.slug}
                    className="group cursor-pointer"
                  >
                    <h4 className="font-bold text-slate-900 group-hover:text-primary/80 transition-colors mb-1">
                      {fact.title}
                    </h4>
                    <p className="text-sm text-slate-500 line-clamp-2">
                      {fact.summary}
                    </p>
                    <div className="mt-2 w-0 group-hover:w-full h-0.5 bg-primary transition-all duration-300"></div>
                  </Link>
                ))}
              </div>
              <Link href="/did-you-know">
                <button className="w-full mt-8 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/80 transition-colors">
                  View All Facts
                </button>
              </Link>
            </div>

            <div className="bg-primary rounded-3xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">
                  Knowledge in your inbox
                </h3>
                <p className="text-indigo-100 text-sm mb-4">
                  Get weekly doses of tech history and future trends.
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 placeholder:text-indigo-200 text-white outline-none focus:bg-white/20"
                />
                {message && (
                  <p className="text-white text-center p-2">{message}</p>
                )}
                <button
                  onClick={handleSubscribe}
                  className="w-full py-2 mt-1 bg-white text-primary rounded-lg font-bold text-sm"
                >
                  {subscribing ? "Subscribing..." : "Subscribe"}
                </button>
              </div>
              <Lightbulb
                size={120}
                className="absolute -bottom-10 -right-10 text-white/10 rotate-12"
              />
            </div>
            <WhatsAppChannel />
          </aside>
        </div>

        <section className="mt-24 border-t border-slate-200 pt-16">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-black text-slate-900">
                Latest Articles
              </h2>
              <p className="text-slate-500 mt-2">
                Explore the newest stories from our digital laboratory.
              </p>
            </div>
            <Link href="/categories/all">
              <button className="hidden md:flex items-center gap-2 text-primary font-bold group">
                View More
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {latestArticles.map((article) => (
              <div
                key={article.slug}
                className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-primary uppercase">
                      {article?.category?.name ?? "ARTICLE"}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4 text-slate-400 text-xs mb-3">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {article?.read_time} min read
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary/80 transition-colors mb-4 line-clamp-2">
                    {article.title}
                  </h3>
                  <button className="text-sm font-bold text-slate-600 group-hover:text-primary/80 flex items-center gap-2">
                    Read Article <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center md:hidden">
            <button className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold">
              View All Articles
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

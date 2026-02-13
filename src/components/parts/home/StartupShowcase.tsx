import React from "react";
import {
  BookOpen,
  Clock,
  ArrowRight,
  TrendingUp,
  Sparkles,
  User,
} from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";

export default function StartupShowcase({
  articles,
}: {
  articles: JoinedArticle[];
}) {
  const featured = articles[0];
  const list = articles.slice(1);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="mb-16 border-b border-slate-200 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
              Startup <span className="text-primary">Stories</span>
            </h2>
            <p className="text-gray-500 mt-2">
              Highlighting the people shaping Rwanda and Africa's tech future
            </p>
          </div>
          <Link href="/categories/startups">
            <button className="hidden md:flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all">
              VIEW ALL PEOPLE <ArrowRight size={16} />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 group cursor-pointer">
            <div
              className={`relative h-[500px] w-full rounded-3xl overflow-hidden bg-linear-to-br from-primary/40 to-primary/80 p-12 flex flex-col justify-end shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]`}
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/30">
                    {featured.category?.name}
                  </span>
                  <span className="flex items-center gap-1 text-white/80 text-xs font-medium">
                    <Clock size={14} /> {featured.read_time} Mins
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                  {featured.title}
                </h2>
                <p className="text-white/80 text-lg max-w-lg leading-relaxed">
                  {featured.summary}
                </p>
                <div className="pt-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                      <User size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">
                        {featured.author?.name}
                      </div>
                      <div className="text-white/60 text-xs italic">
                        {featured.author?.title}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white text-slate-900 p-4 rounded-full shadow-lg group-hover:translate-x-2 transition-transform">
                    <ArrowRight size={24} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Side Feed of Articles */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-2 px-2 flex items-center gap-2">
              <BookOpen size={14} /> More from the series
            </h3>

            <div className="space-y-6">
              {list.map((article) => (
                <div
                  key={article?.slug}
                  className="group cursor-pointer flex gap-6 p-4 rounded-2xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all border border-transparent hover:border-slate-100"
                >
                  <div
                    className={`shrink-0 w-24 h-24 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-black text-2xl shadow-inner`}
                  >
                    {article.title.charAt(0)}
                  </div>
                  <div className="flex flex-col justify-between py-1">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider">
                          {article?.category?.name}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                        {article.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {article?.read_time} Mins
                      </span>
                      <span>By {article?.author?.name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-4 w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all">
              View All Articles <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

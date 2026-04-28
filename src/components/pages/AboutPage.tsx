"use client";

import { useEffect, useState } from "react";
import {
  Goal,
  Eye,
  Zap,
  Package,
  Check,
  Heart,
  Users,
  Megaphone,
  Briefcase,
  PenTool,
  Coffee,
  Handshake,
  MessageSquareQuote,
  ExternalLink,
  Search,
  Star,
} from "lucide-react";
import { InfoCard } from "../parts/about/AboutInfoCard";
import Link from "next/link";
import { AuthorCard } from "@/types/users";
import Loading from "@/app/loading";
import { fetchAuthors } from "@/supabase/crud/GET/author";

export default function AboutPage() {
  const [authors, setAuthors] = useState<AuthorCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        const results = await fetchAuthors();

        setAuthors(results ?? []);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setAuthors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-primary pt-16 pb-24 text-white rounded-b-[3rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-start">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md mr-6 border border-white/20">
              <Package className="w-10 h-10 text-blue-200" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">
                About Us & Our Mission
              </p>
              <h1 className="text-4xl md:text-5xl font-black leading-tight">
                {`Documenting and Promoting Rwanda's Tech`}
              </h1>
              <p className="mt-4 text-xl opacity-90 max-w-4xl font-medium leading-relaxed">
                Techinika is the premier media platform dedicated to elevating
                the technology ecosystem in Rwanda through storytelling and
                awareness cultivation.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        <section className="mb-12 relative z-20">
          <div className="bg-gradient-to-r from-primary/80 to-primary rounded-3xl p-1 shadow-xl">
            <div className="bg-white rounded-[1.4rem] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-5">
                <div className="p-4 bg-indigo-50 text-primary rounded-2xl hidden sm:block">
                  <Search size={28} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="text-amber-400 fill-amber-400" size={16} />
                    <span className="text-xs font-black text-primary uppercase tracking-widest">
                      Never miss an update
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 mb-2">
                    Prefer Techinika in your Search
                  </h3>
                  <p className="text-gray-500 font-medium max-w-lg">
                    Add techinika.com to your Google Search preferences to see
                    our latest stories first when searching for Rwandan tech
                    news.
                  </p>
                </div>
              </div>
              <Link
                href="https://www.google.com/preferences/source?q=techinika.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto flex items-center justify-center gap-3 bg-primary text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 active:scale-95 group"
              >
                Set Preference
                <ExternalLink
                  size={18}
                  className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                />
              </Link>
            </div>
          </div>
        </section>
        <section
          id="who-we-are"
          className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl mb-12 border border-gray-100"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-8 bg-primary rounded-full" />
            <h2 className="text-3xl font-extrabold text-gray-900">
              Who We Are
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <InfoCard
              icon={Goal}
              title="Our Mission"
              text="To report, preserve, and promote Rwanda’s technology journey while empowering individuals, businesses, and communities to share stories that inspire innovation and digital growth."
              color="text-primary"
            />
            <InfoCard
              icon={Eye}
              title="Our Vision"
              text="To become Rwanda’s most trusted and dynamic tech publishing platform; supporting visibility, awareness, and collaboration across the entire technology ecosystem."
              color="text-primary"
            />
            <InfoCard
              icon={Zap}
              title="Our Core Activity"
              text="Telling stories is our heartbeat. We document the evolution of tech in Rwanda through deep-dives, interviews, and daily news—provided free to our community."
              color="text-amber-500"
            />
          </div>

          <div className="mt-12 pt-10 border-t border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Check className="text-green-500" /> Core Values
            </h3>
            <div className="flex flex-wrap gap-3">
              {[
                "Accuracy",
                "Inclusive",
                "Community",
                "Integrity",
                "Impact-Focused",
                "Creativity",
              ].map((val) => (
                <div
                  key={val}
                  className="flex items-center text-sm font-bold text-gray-700 bg-gray-100 px-6 py-3 rounded-full hover:bg-primary hover:text-white transition-all cursor-default"
                >
                  {val}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 mb-4">
              What We Can Do For You
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We are here to support the growth of your ideas, jobs, and brands.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Free: Stories */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-6">
                <MessageSquareQuote size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Telling Your Story</h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Our main activity is documenting the journey of innovators. We
                tell your stories at no cost to you.
              </p>
              <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase">
                Free
              </span>
            </div>

            {/* Free: Job/Event Sharing */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-50 text-primary rounded-2xl flex items-center justify-center mb-6">
                <Briefcase size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Jobs & Events</h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Sharing your job applications or calls for event registrations
                is completely free on our platform.
              </p>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full uppercase">
                Free
              </span>
            </div>

            {/* Paid: Advertising */}
            <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-md relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Megaphone size={60} />
              </div>
              <div className="w-12 h-12 bg-blue-50 text-primary rounded-2xl flex items-center justify-center mb-6">
                <Megaphone size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">Paid Advertising</h3>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Reach our niche audience through Banner Ads and Sponsored
                Articles tailored to your needs.
              </p>
              <ul className="text-sm text-gray-500 space-y-2 mb-4">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-blue-500" /> Unlimited edits
                  by you
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-blue-500" /> Quotation
                  provided upfront
                </li>
              </ul>
              <div className="bg-blue-50 p-3 rounded-xl text-xs text-blue-700 font-medium border border-blue-100">
                Note: A fee applies if you request more than 2 rounds of edits
                from our team.
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Team Section */}
        <section className="mb-20">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-1.5 h-8 bg-primary rounded-full" />
            <h2 className="text-3xl font-extrabold text-gray-900">
              Our Editorial Team
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {authors &&
              authors.map((member) => (
                <Link
                  href={`/author/${member?.username}`}
                  key={member?.name}
                  className="text-center group"
                >
                  <div className="w-full aspect-square bg-gray-200 rounded-[2rem] mb-4 overflow-hidden border-4 border-white shadow-sm group-hover:border-primary transition-all">
                    {(member?.image?.url || member?.image_url) ? (
                      <img
                        src={(member?.image?.url || member?.image_url) ?? ''}
                        alt={member?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 text-gray-400">
                        <Users size={48} strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <h4 className="font-bold text-gray-900">{member?.name} </h4>
                  <p className="text-sm text-gray-500">{member?.title}</p>
                </Link>
              ))}
          </div>
        </section>

        <section className="bg-gradient-to-br from-blue-900 to-primary text-white p-10 md:p-16 rounded-[3rem] shadow-2xl relative overflow-hidden">
          <div className="absolute bottom-0 right-0 opacity-10 -rotate-12 translate-y-1/4 translate-x-1/4">
            <Heart size={300} />
          </div>

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-bold mb-6 border border-white/20">
              <Coffee size={16} /> Keeping the lights on
            </div>
            <h2 className="text-3xl md:text-4xl font-black mb-6 leading-tight">
              Support Our Mission
            </h2>
            <p className="text-lg opacity-90 mb-8 leading-relaxed">
              We never ask for payment for our core journalism, but sustaining a
              high-quality platform requires resources. If you value our impact
              on the Rwandan tech ecosystem, consider supporting our operations.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="https://agaseke.me/techinika"
                target="_blank"
                className="flex items-center justify-center gap-2 bg-white text-primary px-8 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
              >
                <Heart className="text-rose-500" fill="currentColor" />
                Support us on Agaseke
              </Link>
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/20 transition-colors"
              >
                <Handshake />
                Partner for In-kind Exchange
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

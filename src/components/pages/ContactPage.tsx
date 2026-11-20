import React from "react";
import { Clipboard, Users, Zap, Mail, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import ContactForm from "../parts/ContactForm";

const ContactReasonCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) => (
  <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/70 border border-slate-200/70">
    <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 text-primary flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <h3 className="text-sm font-bold text-slate-950 mb-1">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
    </div>
  </div>
);

const DirectContactInfo: React.FC<{
  icon: React.ElementType;
  title: string;
  value: string;
  link: string;
}> = ({ icon: Icon, title, value, link }) => (
  <a
    href={link}
    className="flex items-center gap-3.5 p-4 bg-slate-50/70 rounded-xl hover:bg-blue-50/60 transition border border-slate-200/80"
  >
    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-primary" />
    </div>
    <div className="min-w-0">
      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
        {title}
      </p>
      <p className="text-base font-bold text-slate-950 truncate">{value}</p>
    </div>
  </a>
);

export default function ContactPage() {
  const contactReasons = [
    {
      icon: Zap,
      title: "Feedback & Topic Ideas",
      description:
        "Have a story tip, coverage idea, or suggestion to improve Techinika? Share it directly with our editors.",
    },
    {
      icon: Users,
      title: "Media & Content Partnerships",
      description:
        "We collaborate on ecosystem research, editorial series, and strategic community partnerships.",
    },
    {
      icon: Clipboard,
      title: "Event & Startup Coverage",
      description:
        "Want your tech event, product launch, or company milestones covered? Reach our newsroom team.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
              <Mail size={14} /> Editorial &amp; Partnerships
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
              Get in Touch with Techinika
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Reach out for editorial pitches, community inquiries, event
              coverage, or strategic collaborations across Rwanda and Africa&apos;s
              tech ecosystem.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
              <h2 className="text-lg font-bold text-slate-950">
                Direct Channels
              </h2>
              <DirectContactInfo
                icon={Mail}
                title="Editorial Email"
                value="editorial@techinika.com"
                link="mailto:editorial@techinika.com"
              />
              <DirectContactInfo
                icon={MessageCircle}
                title="WhatsApp / Call"
                value="+250 791 377 446"
                link="https://wa.me/250791377446"
              />

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Learn more about Techinika
                  <ArrowRight size={14} />
                </Link>
              </div>
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
              <h2 className="text-lg font-bold text-slate-950 mb-4">
                How We Can Work Together
              </h2>
              <div className="space-y-3">
                {contactReasons.map((reason, index) => (
                  <ContactReasonCard key={index} {...reason} />
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <ContactForm />
            <div className="p-5 bg-blue-50/70 rounded-2xl border border-blue-100 text-sm text-slate-700 leading-relaxed">
              <h3 className="font-bold text-slate-950 mb-1">
                Press Releases &amp; Media Kits
              </h3>
              <p>
                For product launches, funding announcements, or event
                coverage, please email press materials or high-resolution
                visuals directly to{" "}
                <a
                  href="mailto:editorial@techinika.com"
                  className="font-semibold text-primary hover:underline"
                >
                  editorial@techinika.com
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

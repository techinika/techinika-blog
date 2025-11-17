"use client";

import React, { useEffect } from "react";
import { Clipboard, Users, Zap, Mail, MessageCircle, Info } from "lucide-react";
import Link from "next/link";
import ContactForm from "../parts/ContactForm";

export default function ContactPage() {
  // Load Tailwind CSS CDN for styling
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.tailwindcss.com";
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const contactReasons = [
    {
      icon: Zap,
      title: "Feedback & Topic Ideas",
      description:
        "Got a brilliant idea for technology coverage or suggestions on how to improve our platform? We welcome all input!",
    },
    {
      icon: Users,
      title: "Media & Content Partnerships",
      description:
        "We are open to media collaborations, content exchanges, and strategic partnerships. Let's grow together in the tech space.",
    },
    {
      icon: Clipboard,
      title: "Event & Business Coverage",
      description:
        "Need your technology event covered or your business operations featured? Reach out to our editorial team for tailored content solutions.",
    },
  ];

  const ContactReasonCard = ({
    icon: Icon,
    title,
    description,
  }: {
    icon: React.ElementType;
    title: string;
    description: string;
  }) => (
    <div className="flex p-4 rounded-xl transition-colors duration-300 border-l-4 border-blue-100 hover:bg-blue-50">
      <div className="flex-shrink-0 mr-4 mt-1">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-gray-600 text-sm">{description}</p>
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
      className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition duration-200 shadow-sm border border-gray-200"
    >
      <Icon className="w-6 h-6 mr-4 text-primary flex-shrink-0" />
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase">{title}</p>
        <p className="text-lg font-semibold text-gray-800">{value}</p>
      </div>
    </a>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased">
      <header className="bg-primary pt-16 pb-20 text-white rounded-b-3xl shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Get in Touch with Techinika
          </h1>
          <p className="text-lg sm:text-xl text-blue-200 max-w-4xl mx-auto">
            We are always excited to connect with our community and potential
            partners. Whether it is a quick question or a major collaboration,
            your message matters.
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 space-y-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
                Contact Channels
              </h2>
              <DirectContactInfo
                icon={Mail}
                title="Email Us"
                value="editorial@techinika.com"
                link="mailto:editorial@techinika.com"
              />
              <DirectContactInfo
                icon={MessageCircle}
                title="WhatsApp / Call"
                value="+250 791 377 446"
                link="https://wa.me/250791377446"
              />

              <Link
                href="/about"
                className="mt-4 flex items-center text-primary hover:text-primary font-semibold transition text-sm pt-2 border-t border-gray-100"
              >
                <Info className="w-4 h-4 mr-2" />
                Learn more about Techinika
              </Link>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">
                Why Contact Us?
              </h2>
              <div className="space-y-4">
                {contactReasons.map((reason, index) => (
                  <ContactReasonCard key={index} {...reason} />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContactForm />
            <div className="mt-8 p-4 bg-yellow-50 rounded-xl border border-yellow-200 shadow-sm text-sm">
              <h3 className="font-semibold text-yellow-700 mb-1">
                For Detailed Coverage
              </h3>
              <p className="text-gray-700">
                If your request involves{" "}
                <b>
                  in-depth business operations, product launches, or major
                  events
                </b>
                , please use the <b>email or WhatsApp</b> channels above to
                attach press releases, documents, or high-quality visuals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

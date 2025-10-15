"use client";

import { Clipboard, Users, Zap } from "lucide-react";
import React, { useState } from "react";
import { sendMessage } from "@/supabase/crud/INSERT";
import ContactForm from "../parts/ContactForm";

function ContactPage() {
  const contactReasons = [
    {
      icon: Zap,
      title: "Feedback & Topic Ideas",
      description:
        "Got a brilliant idea for a new technology we can cover, rate, or suggestions on how to improve our platform? We welcome all input!",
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
    <div className="flex p-4 rounded-xl hover:bg-blue-50 transition-colors duration-300">
      <div className="flex-shrink-0 mr-4 mt-1">
        <Icon className="w-6 h-6 text-blue-600" />
      </div>
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans antialiased">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12 py-10 bg-blue-50 rounded-3xl shadow-lg border border-blue-200">
          <h1 className="text-5xl font-extrabold text-blue-600 mb-4 tracking-tight">
            Get in Touch with Techinika
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            We are always excited to connect with our community and potential
            partners. Whether it is a quick question or a major collaboration,
            your message matters.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-3">
              Why Contact Us?
            </h2>
            <div className="space-y-4">
              {contactReasons.map((reason, index) => (
                <ContactReasonCard key={index} {...reason} />
              ))}
            </div>

            <div className="mt-8 p-6 bg-pink-100 rounded-xl border border-pink-200 shadow-md">
              <h3 className="text-xl font-semibold text-pink-700 mb-2">
                Dedicated Coverage
              </h3>
              <p className="text-gray-700 text-sm">
                If your request relates to{" "}
                <b>
                  in-depth business operations, product launches, or major
                  events
                </b>
                , please use the email or WhatsApp to attach relevant press
                releases or documents.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;

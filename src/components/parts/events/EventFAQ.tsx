"use client";

import { FAQ } from "@/types/event";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { sanitizeHtml } from "@/lib/sanitize";

const FAQItem: React.FC<FAQ> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-1">
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex justify-between items-center gap-4 w-full py-4 text-left focus:outline-none group"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-primary transition-colors">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 group-hover:text-primary shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="pb-4">
          <div
            className="prose prose-slate prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(answer ?? "") }}
          />
        </div>
      )}
    </div>
  );
};

export const FAQSection: React.FC<{ faqs: FAQ[] }> = ({ faqs }) => {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-6">
        Frequently Asked Questions
      </h2>
      <div className="bg-white px-6 sm:px-8 py-2 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="divide-y divide-slate-100">
          {faqs.map((faq, idx) => (
            <FAQItem
              key={faq.question || idx}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

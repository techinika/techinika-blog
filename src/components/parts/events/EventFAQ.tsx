"use client";

import { FAQ } from "@/types/event";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { sanitizeHtml } from "@/lib/sanitize";

const FAQItem: React.FC<FAQ> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`border-gray-200`}>
      <button
        className="flex justify-between items-center w-full py-4 text-left focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-lg font-semibold text-gray-800">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-primary transition-transform duration-300 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${
          isOpen ? "max-h-96 opacity-100 py-3" : "max-h-0 opacity-0"
        }`}
      >
        <div
          className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! text-gray-700"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(answer ?? "") }}
        ></div>
      </div>
    </div>
  );
};

export const FAQSection: React.FC<{ faqs: FAQ[] }> = ({ faqs }) => (
  <div className="mt-16">
    <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
      Important Logistics & FAQs
    </h2>
    <div className="max-w-7xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-100">
      <div className="divide-y divide-gray-100">
        {faqs.map((faq) => (
          <FAQItem
            key={faq.question}
            question={faq.question}
            answer={faq.answer}
          />
        ))}
      </div>
    </div>
  </div>
);

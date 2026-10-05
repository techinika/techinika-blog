"use client";

import React, { useEffect, useState, useCallback } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";

const tocSections = [
  { id: "acceptance-of-terms", title: "1. Acceptance of Terms" },
  { id: "changes-to-terms", title: "2. Changes to Terms" },
  { id: "intellectual-property", title: "3. Intellectual Property Rights" },
  { id: "user-conduct", title: "4. User Conduct" },
  { id: "professional-services", title: "5. Professional Services" },
  { id: "disclaimers", title: "6. Disclaimers" },
  { id: "limitation-of-liability", title: "7. Limitation of Liability" },
  { id: "governing-law", title: "8. Governing Law & Dispute" },
  { id: "termination", title: "9. Termination" },
  { id: "contact-us", title: "10. Contact Us" },
];

export default function TermsOfUsePage() {
  const [activeSection, setActiveSection] = useState(tocSections[0].id);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px 0px -70% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    tocSections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleScrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setActiveSection(id);
    }
  }, []);

  const TableOfContents = () => (
    <div className="lg:sticky lg:top-8 lg:h-[calc(100vh-8rem)] overflow-y-auto pr-4 pt-2">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
        On This Page
      </h3>
      <nav className="space-y-1">
        {tocSections.map((section) => (
          <button
            key={section.id}
            onClick={() => handleScrollToSection(section.id)}
            className={`
                            flex items-center w-full text-left py-2 px-3 rounded-lg transition duration-150 ease-in-out
                            ${
                              activeSection === section.id
                                ? "bg-blue-100 text-primary font-semibold shadow-sm"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                            }
                        `}
          >
            <ChevronRight
              className={`w-3 h-3 mr-2 ${
                activeSection === section.id ? "text-primary" : "text-gray-400"
              }`}
            />
            <span className="text-sm">{section.title}</span>
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Terms" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start">
            <BookOpen className="w-12 h-12 mr-5 text-gray-500 shrink-0" />
            <div>
              <h1 className="text-4xl font-extrabold mt-1 leading-tight">
                Terms of Use
              </h1>
              <p className="mt-3 text-lg opacity-90 max-w-4xl">
                This document outlines the legal terms that govern your use of
                the Techinika platform and services.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Last Updated: November 16, 2025
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* --- Main Content Container --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-12">
        <div className="bg-white p-6 sm:p-10 rounded-xl shadow-xl border border-gray-100">
          <div className="lg:grid lg:grid-cols-12 lg:gap-10">
            <div className="hidden lg:block lg:col-span-3 border-r border-gray-200">
              <TableOfContents />
            </div>

            {/* Main Document Content */}
            <div className="lg:col-span-9">
              <div className="article-body max-w-none">
                <p>
                  Welcome to Techinika. By accessing or using our website,
                  content, and professional services (including corporate
                  storytelling, sponsored content, and event coverage), you
                  agree to be bound by these Terms of Use (&quot;Terms&quot;)
                  and our Privacy Policy. If you do not agree with all of these
                  Terms, you are expressly prohibited from using the platform.
                </p>

                <h2 id="acceptance-of-terms">1. Acceptance of Terms</h2>
                <p>
                  These Terms constitute a legally binding agreement made
                  between you, whether personally or on behalf of an entity
                  (&quot;you&quot; or &quot;User&quot;), and Techinika,
                  concerning your access to and use of the Techinika website.
                  You represent that you are of legal age to form a binding
                  contract.
                </p>

                <h2 id="changes-to-terms">2. Changes to Terms</h2>
                <p>
                  We reserve the right, in our sole discretion, to make changes
                  or modifications to these Terms at any time and for any
                  reason. We will alert you about any changes by updating the
                  &quot;Last Updated&quot; date of these Terms. It is your
                  responsibility to periodically review these Terms to stay
                  informed of updates.
                </p>

                <h2 id="intellectual-property">
                  3. Intellectual Property Rights
                </h2>
                <p>
                  Unless otherwise indicated, the platform and all content,
                  features, and functionality (including all articles,
                  photographs, video, text, graphics, and trademarks) are the
                  proprietary property of Techinika and are protected by
                  copyright and trademark laws.
                </p>
                <ul>
                  <li>
                    <strong>Limited License:</strong> We grant you a limited,
                    non-exclusive, non-transferable, and revocable license to
                    access and use the platform and content for your personal,
                    non-commercial use only.
                  </li>
                  <li>
                    <strong>Prohibited Use:</strong> You may not copy,
                    reproduce, distribute, sell, or exploit for any commercial
                    purpose any part of the platform or content without our
                    express prior written permission. This includes systematic
                    retrieval of data or other content to create or compile a
                    collection, compilation, database, or directory.
                  </li>
                </ul>

                <h2 id="user-conduct">4. User Conduct</h2>
                <p>As a user of the platform, you agree not to:</p>
                <ul>
                  <li>
                    Systematically retrieve data or other content from the site
                    to create or compile, directly or indirectly, a collection,
                    compilation, database, or directory without written
                    permission from us.
                  </li>
                  <li>
                    Engage in unauthorized framing of or linking to the
                    platform.
                  </li>
                  <li>
                    Make any unauthorized use of the platform, including
                    collecting usernames and/or email addresses of users by
                    electronic or other means for the purpose of sending
                    unsolicited email.
                  </li>
                  <li>
                    Interfere with, disrupt, or create an undue burden on the
                    platform or the networks or services connected to the
                    platform.
                  </li>
                  <li>
                    Use the platform as part of any effort to compete with us or
                    otherwise use the platform and/or the content for any
                    revenue-generating endeavor or commercial enterprise.
                  </li>
                </ul>

                <h2 id="professional-services">
                  5. Professional Services (Sponsored Content, etc.)
                </h2>
                <p>
                  Any engagement for professional services, such as corporate
                  storytelling, sponsored content creation, or event coverage,
                  is governed by a **separate, written contract** (Service
                  Agreement) between Techinika and the client. The terms of that
                  Service Agreement will supersede these Terms of Use regarding
                  the specific deliverables and obligations related to the paid
                  service.
                </p>

                <h2 id="disclaimers">6. Disclaimers</h2>
                <p>
                  The platform and content are provided on an &quot;as-is&quot;
                  and &quot;as-available&quot; basis. You agree that your use of
                  the platform and our services will be at your sole risk. To
                  the fullest extent permitted by law, we disclaim all
                  warranties, express or implied, in connection with the
                  platform and your use thereof, including, without limitation,
                  the implied warranties of merchantability, fitness for a
                  particular purpose, and non-infringement. We make no
                  warranties or representations about the accuracy or
                  completeness of the platform&apos;s content or the content of
                  any websites linked to the platform.
                </p>

                <h2 id="limitation-of-liability">7. Limitation of Liability</h2>
                <p>
                  In no event will Techinika or its directors, employees, or
                  agents be liable to you or any third party for any direct,
                  indirect, consequential, exemplary, incidental, special, or
                  punitive damages, including lost profit, lost revenue, loss of
                  data, or other damages arising from your use of the platform,
                  even if we have been advised of the possibility of such
                  damages.
                </p>

                <h2 id="governing-law">
                  8. Governing Law and Dispute Resolution
                </h2>
                <p>
                  These Terms shall be governed by and defined in accordance
                  with the laws of the Republic of Rwanda, without regard to its
                  conflict of law principles. Any legal action or proceeding
                  arising under these Terms shall be brought exclusively in the
                  courts located in Rwanda.
                </p>

                <h2 id="termination">9. Termination</h2>
                <p>
                  We may terminate or suspend your access to all or part of the
                  platform, without notice and in our sole discretion, for
                  breach of these Terms, including, but not limited to, the
                  breach of any of the User Conduct provisions.
                </p>

                <h2 id="contact-us">10. Contact Us</h2>
                <p>
                  If you have questions or comments about these Terms, please
                  contact us at:
                </p>
                <ul>
                  <li>
                    <strong>Email:</strong>{" "}
                    <a href="mailto:editorial@techinika.com">
                      editorial@techinika.com
                    </a>
                  </li>
                  <li>
                    <strong>Address:</strong> Kigali, Rwanda
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

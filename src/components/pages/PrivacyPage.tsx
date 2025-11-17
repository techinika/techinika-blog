"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Lock, ChevronRight } from "lucide-react";

const tocSections = [
  { id: "data-collected", title: "1. What Data We Collect" },
  { id: "use-of-data", title: "2. How We Use Your Data" },
  { id: "data-sharing", title: "3. How We Share Information" },
  { id: "cookies", title: "4. Cookies and Tracking" },
  { id: "data-security", title: "5. Data Security Measures" },
  { id: "your-rights", title: "6. Your Privacy Rights" },
  { id: "policy-updates", title: "7. Policy Updates" },
  { id: "contact", title: "8. Contact Us" },
];

export default function PrivacyPolicyPage() {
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
        Table of Contents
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
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-primary pt-16 pb-20 text-white rounded-b-3xl shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start">
            <Lock className="w-12 h-12 mr-5 text-blue-200 flex-shrink-0" />
            <div>
              <h1 className="text-4xl font-extrabold mt-1 leading-tight">
                Privacy Policy
              </h1>
              <p className="mt-3 text-lg opacity-90 max-w-4xl">
                Your privacy is important to us. This policy details how
                Techinika collects, uses, protects, and discloses your personal
                information.
              </p>
              <p className="mt-2 text-sm text-blue-200">
                Last Updated: November 16, 2025
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-12">
        <div className="bg-white p-6 sm:p-10 rounded-xl shadow-xl border border-gray-100">
          <div className="lg:grid lg:grid-cols-12 lg:gap-10">
            <div className="hidden lg:block lg:col-span-3 border-r border-gray-200">
              <TableOfContents />
            </div>

            <div className="lg:col-span-9">
              <div className="prose prose-lg max-w-none prose-blue prose-headings:font-bold prose-headings:text-gray-900 prose-a:text-primary hover:prose-a:text-primary">
                <p>
                  This Privacy Policy governs the manner in which Techinika
                  collects, uses, maintains, and discloses information collected
                  from users (each, a &quot;User&quot;) of the{" "}
                  <a href="http://www.techinika.com">
                    http://www.techinika.com
                  </a>{" "}
                  website (&quot;Site&quot;). This privacy policy applies to the
                  Site and all products and services offered by Techinika.
                </p>

                <h2 id="data-collected">1. What Data We Collect</h2>
                <p>
                  We may collect personal identification information from Users
                  in a variety of ways, including, but not limited to, when
                  Users visit our site, register on the site, place an order,
                  subscribe to the newsletter, respond to a survey, fill out a
                  form, and in connection with other activities, services,
                  features or resources we make available on our Site.
                </p>
                <ul>
                  <li>
                    <strong>Personal Identification Data:</strong> Name, email
                    address, phone number, and mailing address (when provided).
                  </li>
                  <li>
                    <strong>Non-Personal Identification Data:</strong> Browser
                    name, the type of computer, and technical information about
                    Users&apos; means of connection to our Site, such as the
                    operating system and the Internet service providers
                    utilized.
                  </li>
                  <li>
                    <strong>Interaction Data:</strong> Reading habits, content
                    preferences, and site activity.
                  </li>
                </ul>

                <h2 id="use-of-data">2. How We Use Your Data</h2>
                <p>
                  Techinika collects and uses Users&apos; personal information
                  for the following purposes:
                </p>
                <ul>
                  <li>
                    To **Improve Customer Service**: Information you provide
                    helps us respond to your customer service requests and
                    support needs more efficiently.
                  </li>
                  <li>
                    To **Personalize User Experience**: We may use information
                    in the aggregate to understand how our Users as a group use
                    the services and resources provided on our Site.
                  </li>
                  <li>
                    To **Process Transactions**: We may use the information
                    Users provide about themselves when placing an order only to
                    provide service to that order. We do not share this
                    information with outside parties except to the extent
                    necessary to provide the service.
                  </li>
                  <li>
                    To **Send Periodic Emails**: If User decides to opt-in to
                    our mailing list, they will receive emails that may include
                    company news, updates, related product or service
                    information, etc.
                  </li>
                </ul>

                <h2 id="data-sharing">3. How We Share Information</h2>
                <p>
                  We do not sell, trade, or rent Users&apos; personal
                  identification information to others. We may share generic
                  aggregated demographic information not linked to any personal
                  identification information regarding visitors and users with
                  our business partners, trusted affiliates, and advertisers for
                  the purposes outlined above.
                </p>
                <ul>
                  <li>
                    <strong>Third-party service providers:</strong> We may use
                    third-party service providers to help us operate our
                    business and the Site or administer activities on our
                    behalf, such as sending out newsletters or surveys. We may
                    share your information with these third parties for those
                    limited purposes.
                  </li>
                  <li>
                    <strong>Legal Compliance:</strong> We may release
                    information when its release is appropriate to comply with
                    the law, enforce our site policies, or protect ours or
                    others&apos; rights, property, or safety.
                  </li>
                </ul>

                <h2 id="cookies">4. Cookies and Tracking</h2>
                <p>
                  Our Site may use &quot;cookies&quot; to enhance User
                  experience. User&apos;s web browser places cookies on their
                  hard drive for record-keeping purposes and sometimes to track
                  information about them. Users may choose to set their web
                  browser to refuse cookies or to alert you when cookies are
                  being sent. If they do so, note that some parts of the Site
                  may not function properly.
                </p>

                <h2 id="data-security">5. Data Security Measures</h2>
                <p>
                  We adopt appropriate data collection, storage, and processing
                  practices and security measures to protect against
                  unauthorized access, alteration, disclosure, or destruction of
                  your personal information, username, password, transaction
                  information, and data stored on our Site.
                </p>

                <h2 id="your-rights">6. Your Privacy Rights</h2>
                <p>
                  Depending on your location, you may have the right to request
                  access to, correction of, deletion of, or restriction of the
                  processing of your personal data. You can exercise these
                  rights by contacting us using the details provided below. We
                  will respond to your request within a reasonable timeframe.
                </p>

                <h2 id="policy-updates">7. Policy Updates</h2>
                <p>
                  Techinika has the discretion to update this privacy policy at
                  any time. When we do, we will revise the updated date at the
                  top of this page. We encourage Users to frequently check this
                  page for any changes to stay informed about how we are helping
                  to protect the personal information we collect. You
                  acknowledge and agree that it is your responsibility to review
                  this privacy policy periodically and become aware of
                  modifications.
                </p>

                <h2 id="contact">8. Contact Us</h2>
                <p>
                  If you have any questions about this Privacy Policy, the
                  practices of this site, or your dealings with this site,
                  please contact us at:
                </p>
                <ul>
                  <li>
                    <strong>Email:</strong>{" "}
                    <a href="mailto:privacy@techinika.com">
                      privacy@techinika.com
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

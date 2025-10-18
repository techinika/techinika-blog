"use client";

import React, { useState } from "react";
import {
  MapPin,
  Calendar,
  Users,
  Clock,
  Zap,
  Link,
  Mic,
  ChevronDown,
  Handshake,
  Mail,
  Globe,
  Phone,
  User,
} from "lucide-react";

// --- 1. Type Definitions ---

type EventStatus = "Upcoming" | "Past";
type EventType =
  | "Webinar"
  | "Conference"
  | "Workshop"
  | "Networking"
  | "Launch";

interface Speaker {
  id: number;
  name: string;
  title: string;
  company: string;
  imageUrl: string;
}

interface AgendaItem {
  time: string;
  title: string;
  speakerId: number | null; // null for breaks/panels
}

interface Partner {
  name: string;
  logoUrl: string;
  link: string;
}

interface FAQ {
  question: string;
  answer: string;
}

interface Organizer {
  name: string;
  email: string;
  phone?: string;
  website: string;
  contactPerson: string;
}

interface SingleEvent {
  id: number;
  title: string;
  date: Date;
  location: string;
  type: EventType;
  status: EventStatus;
  fullDescription: string;
  agenda: AgendaItem[];
  speakers: Speaker[];
  partners: Partner[];
  faqs: FAQ[];
  organizer: Organizer; // New field
  registrationLink: string;
  mapEmbedUrl: string;
}

// --- 2. Mock Data for Single Event ---

const MOCK_SPEAKERS: Speaker[] = [
  {
    id: 101,
    name: "Dr. Aisha Hassan",
    title: "Chief Data Scientist",
    company: "Nexus AI Labs",
    imageUrl: "https://placehold.co/100x100/374151/ffffff?text=AH",
  },
  {
    id: 102,
    name: "Kwame Adjei",
    title: "Director of Policy",
    company: "GreenTech Africa",
    imageUrl: "https://placehold.co/100x100/4B5563/ffffff?text=KA",
  },
  {
    id: 103,
    name: "Sana Khan",
    title: "Lead Architect",
    company: "Global Impact Fund",
    imageUrl: "https://placehold.co/100x100/6B7280/ffffff?text=SK",
  },
];

const MOCK_PARTNERS: Partner[] = [
  {
    name: "Innovation Hub",
    logoUrl: "https://placehold.co/180x80/5B21B6/ffffff?text=Innovation+Hub",
    link: "#",
  },
  {
    name: "AfriTel Communications",
    logoUrl: "https://placehold.co/180x80/374151/ffffff?text=AfriTel+Comms",
    link: "#",
  },
  {
    name: "Digital Futures Fund",
    logoUrl: "https://placehold.co/180x80/DC2626/ffffff?text=Digital+Fund",
    link: "#",
  },
  {
    name: "Kigali Tech Connect",
    logoUrl: "https://placehold.co/180x80/10B981/ffffff?text=Kigali+Tech",
    link: "#",
  },
  {
    name: "Venture Capital Group",
    logoUrl: "https://placehold.co/180x80/0F766E/ffffff?text=VC+Group",
    link: "#",
  },
  {
    name: "Global Energy Solutions",
    logoUrl: "https://placehold.co/180x80/3B82F6/ffffff?text=GES",
    link: "#",
  },
];

const MOCK_FAQS: FAQ[] = [
  {
    question: "Where can I find accommodation near the venue?",
    answer:
      "We recommend checking out the hotels partnered with the Kigali Convention Centre, which offer a special discount code (SUMMIT2024). Details are available in your registration confirmation email. The nearest major hotels are within a 5-minute walk.",
  },
  {
    question: "Will the conference be live-streamed?",
    answer:
      "Yes, all main stage sessions and workshops will be available via a dedicated online portal for hybrid ticket holders. Links will be provided one day before the event starts. Breakout sessions will not be streamed.",
  },
  {
    question: "Is there free WiFi available?",
    answer:
      'High-speed guest WiFi is provided throughout the convention center, accessible via a short registration process upon arrival. The network name is "KCC-Guest".',
  },
  {
    question: "What is the dress code?",
    answer:
      "The dress code is business casual. For the evening networking mixer, feel free to wear smart casual attire.",
  },
];

const MOCK_ORGANIZER: Organizer = {
  name: "Digital Growth Institute",
  email: "events@digitalgrowth.org",
  phone: "+250 788 123 456",
  website: "https://digitalgrowth.org",
  contactPerson: "Jane Doe, Event Coordinator",
};

const MOCK_SINGLE_EVENT: SingleEvent = {
  id: 1,
  title: "AI in Sustainable Development Summit 2024",
  date: new Date("2024-11-20T10:00:00"),
  location: "Kigali Convention Centre, Rwanda (Hybrid)",
  type: "Conference",
  status: "Upcoming",
  fullDescription:
    "This flagship summit is designed to bridge the gap between cutting-edge artificial intelligence research and practical, scalable solutions for global sustainability challenges. Over two days, we will host plenary sessions, technical workshops, and high-level policy discussions focused on sectors like climate resilience, clean energy optimization, and digital health infrastructure across emerging markets. Attendees will include government representatives, top researchers, venture capitalists, and NGO leaders.",
  agenda: [
    {
      time: "10:00 AM",
      title: "Welcome & Opening Keynote: The AI Imperative",
      speakerId: 101,
    },
    {
      time: "11:00 AM",
      title: "Panel Discussion: Ethical AI Deployment in Africa",
      speakerId: null,
    },
    { time: "12:30 PM", title: "Networking Lunch Break", speakerId: null },
    {
      time: "02:00 PM",
      title: "Workshop: Data Strategy for Climate Modeling",
      speakerId: 102,
    },
    {
      time: "03:30 PM",
      title: "Closing Remarks & Future Funding Opportunities",
      speakerId: 103,
    },
  ],
  speakers: MOCK_SPEAKERS,
  partners: MOCK_PARTNERS,
  faqs: MOCK_FAQS,
  organizer: MOCK_ORGANIZER,
  registrationLink: "#", // Mock link
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3987.525997203308!2d30.119722374944984!3d-1.942777798031267!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19dca6823c343053%3A0x7d2875323a2a7582!2sKigali%20Convention%20Centre!5e0!3m2!1sen!2srw!4v1699920000000!5m2!1sen!2srw",
};

// --- 3. Utility Functions and Components ---

// Format date and time
const formatDate = (date: Date) => {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const StatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  const baseClasses = "text-sm font-bold px-4 py-2 rounded-full";
  const colorClasses =
    status === "Upcoming"
      ? "bg-green-500 text-white"
      : "bg-gray-400 text-white";
  return <span className={`${baseClasses} ${colorClasses}`}>{status}</span>;
};

// Speaker Card and Agenda Section (Logic remains the same)
const SpeakerCard: React.FC<{ speaker: Speaker }> = ({ speaker }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition duration-300 border border-gray-100">
    <img
      src={speaker.imageUrl}
      alt={speaker.name}
      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-blue-500"
    />
    <h3 className="text-lg font-bold text-gray-900">{speaker.name}</h3>
    <p className="text-sm text-blue-600 font-medium">{speaker.title}</p>
    <p className="text-xs text-gray-500 mt-1">{speaker.company}</p>
    <a
      href="#"
      className="text-blue-500 hover:text-blue-700 text-sm mt-3 inline-block"
    >
      View Bio
    </a>
  </div>
);

const AgendaSection: React.FC<{
  agenda: AgendaItem[];
  speakers: Speaker[];
}> = ({ agenda, speakers }) => {
  const getSpeaker = (id: number | null) => speakers.find((s) => s.id === id);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-2">
        <Clock className="w-6 h-6 mr-3 text-blue-600" /> Full Agenda
      </h2>

      <ol className="relative border-l border-gray-200 ml-4">
        {agenda.map((item, index) => {
          const speaker = getSpeaker(item.speakerId);
          return (
            <li key={index} className="mb-8 ml-8">
              <span className="absolute flex items-center justify-center w-5 h-5 bg-blue-100 rounded-full -left-2.5 ring-4 ring-white">
                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              </span>
              <div className="p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition duration-200">
                <time className="mb-1 text-sm font-semibold leading-none text-blue-600">
                  {item.time}
                </time>
                <h3 className="text-xl font-semibold text-gray-900 mt-1">
                  {item.title}
                </h3>
                {speaker ? (
                  <p className="text-sm text-gray-600 flex items-center mt-2">
                    <Mic className="w-4 h-4 mr-1.5 text-gray-500" />
                    <span className="font-medium text-gray-700">
                      {speaker.name}
                    </span>
                    , {speaker.title}
                  </p>
                ) : (
                  <p className="text-sm italic text-gray-500 mt-2">
                    Break/Networking/Panel Session
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

// --- 4. New Organizer Contact Component ---

const OrganizerContact: React.FC<{ organizer: Organizer }> = ({
  organizer,
}) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
    <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2 flex items-center">
      <User className="w-5 h-5 mr-2 text-blue-500" /> Organizer:{" "}
      {organizer.name}
    </h3>
    <div className="space-y-3">
      <div className="flex items-center text-gray-700">
        <Mail className="w-5 h-5 mr-3 text-blue-500 flex-shrink-0" />
        <div>
          <div className="font-semibold">Email</div>
          <a
            href={`mailto:${organizer.email}`}
            className="text-sm text-blue-600 hover:text-blue-800 break-words"
          >
            {organizer.email}
          </a>
        </div>
      </div>
      {organizer.phone && (
        <div className="flex items-center text-gray-700">
          <Phone className="w-5 h-5 mr-3 text-blue-500 flex-shrink-0" />
          <div>
            <div className="font-semibold">Phone</div>
            <a
              href={`tel:${organizer.phone}`}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {organizer.phone}
            </a>
          </div>
        </div>
      )}
      <div className="flex items-center text-gray-700">
        <Globe className="w-5 h-5 mr-3 text-blue-500 flex-shrink-0" />
        <div>
          <div className="font-semibold">Website</div>
          <a
            href={organizer.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-800 break-words"
          >
            {organizer.website.replace(/https?:\/\//, "")}
          </a>
        </div>
      </div>
      <div className="pt-2 border-t border-gray-100">
        <div className="text-xs font-semibold text-gray-500">
          Contact Person:
        </div>
        <div className="text-sm font-medium text-gray-700">
          {organizer.contactPerson}
        </div>
      </div>
    </div>
  </div>
);

// Partners and FAQ Sections (Logic remains the same)

const PartnersSection: React.FC<{ partners: Partner[] }> = ({ partners }) => (
  <div className="mt-16 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
    <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center flex justify-center items-center">
      <Handshake className="w-7 h-7 mr-3 text-blue-600" /> Our Valued Partners
    </h2>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-center">
      {partners.map((partner, index) => (
        <a
          key={index}
          href={partner.link}
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 flex justify-center items-center h-20 transition duration-300 transform hover:scale-105"
          title={`Visit ${partner.name}`}
        >
          <img
            src={partner.logoUrl}
            alt={`${partner.name} Logo`}
            className="max-h-full max-w-full object-contain filter grayscale hover:grayscale-0"
            // Fallback image source if the URL is broken
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://placehold.co/180x80/D1D5DB/1F2937?text=${
                partner.name.split(" ")[0]
              }`;
            }}
          />
        </a>
      ))}
    </div>
  </div>
);

const FAQItem: React.FC<FAQ> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        className="flex justify-between items-center w-full py-4 text-left focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-lg font-semibold text-gray-800">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-blue-500 transition-transform duration-300 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${
          isOpen ? "max-h-96 opacity-100 py-3" : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-gray-600 pb-2 leading-relaxed">{answer}</p>
      </div>
    </div>
  );
};

const FAQSection: React.FC<{ faqs: FAQ[] }> = ({ faqs }) => (
  <div className="mt-16">
    <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
      Important Logistics & FAQs
    </h2>
    <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-100">
      <div className="divide-y divide-gray-100">
        {faqs.map((faq, index) => (
          <FAQItem key={index} question={faq.question} answer={faq.answer} />
        ))}
      </div>
    </div>
  </div>
);

// --- 5. Main Single Event Page Component ---

const SingleEventPage: React.FC = () => {
  const event = MOCK_SINGLE_EVENT;
  const isUpcoming = event.status === "Upcoming";

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* --- Hero Section --- */}
      <div className="bg-blue-600 text-white pt-16 pb-12 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-start">
            <StatusBadge status={event.status} />
            <span className="text-sm font-medium bg-blue-700/50 px-3 py-1 rounded-full flex items-center">
              <Users className="w-4 h-4 mr-1" /> {event.type}
            </span>
          </div>

          <h1 className="text-5xl font-extrabold mt-4 mb-3 leading-tight">
            {event.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-8 text-blue-200 mt-4">
            <div className="flex items-center text-lg font-medium">
              <Calendar className="w-6 h-6 mr-3" />
              <span>
                {formatDate(event.date)} at {formatTime(event.date)}
              </span>
            </div>
            <div className="flex items-center text-lg font-medium">
              <MapPin className="w-6 h-6 mr-3" />
              <span>{event.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- Main Content and Sidebar Grid --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (Description and Agenda) - 2/3 width */}
          <div className="lg:col-span-2 space-y-12">
            {/* Event Description Card */}
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-2">
                <Zap className="w-6 h-6 mr-3 text-blue-600" /> About This Event
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                {event.fullDescription}
              </p>
              {isUpcoming && (
                <a
                  href={event.registrationLink}
                  className="mt-6 inline-flex items-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-blue-500 hover:bg-blue-600 transition duration-300 shadow-md"
                >
                  Register Now
                </a>
              )}
            </div>

            {/* Agenda Section */}
            <AgendaSection agenda={event.agenda} speakers={event.speakers} />
          </div>

          {/* Right Column (Key Info, Organizer, Map, Actions) - 1/3 width */}
          <div className="lg:col-span-1 space-y-8">
            {/* Organizer Contact Card (NEW) */}
            <div className="sticky top-8 space-y-8">
              <OrganizerContact organizer={event.organizer} />

              {/* Key Information Summary */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">
                  Event Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center text-gray-700">
                    <Calendar className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <div className="font-semibold">Date & Time</div>
                      <div className="text-sm">
                        {formatDate(event.date)}, {formatTime(event.date)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <MapPin className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <div className="font-semibold">Location</div>
                      <div className="text-sm">{event.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Users className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <div className="font-semibold">Format</div>
                      <div className="text-sm">{event.type}</div>
                    </div>
                  </div>
                </div>

                {isUpcoming && (
                  <a
                    href={event.registrationLink}
                    className="w-full mt-6 flex items-center justify-center px-4 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-blue-500 hover:bg-blue-600 transition duration-300 shadow-xl"
                  >
                    <Link className="w-5 h-5 mr-2" /> Final Registration
                  </a>
                )}
              </div>
            </div>

            {/* Map Embed */}
            <div className="rounded-xl overflow-hidden shadow-lg border border-gray-100">
              <h3 className="bg-white p-4 text-xl font-bold text-gray-900">
                Venue Map
              </h3>
              <iframe
                title="Event Location Map"
                src={event.mapEmbedUrl}
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </div>

      {/* --- Speakers Section (Full Width) --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
          Meet the Speakers
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {event.speakers.map((speaker) => (
            <SpeakerCard key={speaker.id} speaker={speaker} />
          ))}
        </div>
      </div>

      {/* --- Partners Section (Full Width) --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PartnersSection partners={event.partners} />
      </div>

      {/* --- FAQ/Logistics Section (Full Width) --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <FAQSection faqs={event.faqs} />
      </div>
    </div>
  );
};

export default SingleEventPage;

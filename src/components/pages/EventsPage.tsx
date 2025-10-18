"use client";

import React, { useState, useMemo } from "react";
import { MapPin, Calendar, Users, Zap, Clock, Search, X } from "lucide-react";
import { Event, EVENT_TYPES, EventStatus, EventType } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

const MOCK_EVENTS: Event[] = [
  {
    id: 1,
    title: "AI in Sustainable Development Summit 2024",
    date: new Date("2024-11-20T10:00:00"),
    location: "Kigali Convention Centre, Rwanda (Hybrid)",
    type: "Conference",
    description:
      "A major summit bringing together global leaders to discuss practical applications of AI for achieving Sustainable Development Goals.",
    status: "Featured",
  },
  {
    id: 2,
    title: "Digital Transformation Workshop for SMEs",
    date: new Date("2024-10-28T09:00:00"),
    location: "Online Webinar (Zoom)",
    type: "Workshop",
    description:
      "A practical session on implementing modern digital tools for small and medium-sized enterprises.",
    status: "Upcoming",
  },
  {
    id: 3,
    title: "Venture Capital Networking Mixer",
    date: new Date("2024-11-15T18:30:00"),
    location: "Four Points Hotel, Accra, Ghana",
    type: "Networking",
    description:
      "Connect with investors and founders from the West African tech ecosystem.",
    status: "Upcoming",
  },
  {
    id: 4,
    title: "Q3 Tech Product Launch Showcase",
    date: new Date("2024-08-05T14:00:00"),
    location: "Cape Town, South Africa",
    type: "Launch",
    description:
      "Showcasing the latest products from local startups that received funding this quarter.",
    status: "Past",
  },
  {
    id: 5,
    title: "Grant Writing Masterclass: Energy Sector",
    date: new Date("2024-07-10T11:00:00"),
    location: "Online Webinar (Teams)",
    type: "Webinar",
    description:
      "Learn how to secure funding for innovative renewable energy projects.",
    status: "Past",
  },
  {
    id: 6,
    title: "Blockchain for Supply Chain Efficiency",
    date: new Date("2024-12-01T15:00:00"),
    location: "Virtual Conference",
    type: "Webinar",
    description:
      "An in-depth look at how blockchain can optimize logistics and supply chains.",
    status: "Upcoming",
  },
  {
    id: 7,
    title: "FinTech Innovation Challenge Kick-off",
    date: new Date("2024-09-10T17:00:00"),
    location: "Nairobi Innovation Hub",
    type: "Networking",
    description:
      "Start of the annual competition for financial technology startups.",
    status: "Past",
  },
];

const StatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  const baseClasses = "text-xs font-semibold px-3 py-1 rounded-full";
  let colorClasses = "";

  if (status === "Featured" || status === "Upcoming") {
    colorClasses = "bg-green-100 text-green-700 border border-green-300";
  } else if (status === "Past") {
    colorClasses = "bg-gray-100 text-gray-500 border border-gray-300";
  }

  return <span className={`${baseClasses} ${colorClasses}`}>{status}</span>;
};

const EventListItem: React.FC<{ event: Event }> = ({ event }) => {
  const isPast = event.status === "Past";

  return (
    <div
      className={`p-5 rounded-xl transition duration-300 transform border ${
        isPast
          ? "bg-gray-50 border-gray-200"
          : "bg-white hover:shadow-lg border-blue-100"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <StatusBadge status={event.status} />
        <span className="text-sm text-blue-600 font-medium flex items-center">
          <Users className="w-4 h-4 mr-1" />
          {event.type}
        </span>
      </div>

      <h3
        className={`text-xl font-bold ${
          isPast ? "text-gray-500" : "text-gray-900"
        } mb-2`}
      >
        {event.title}
      </h3>
      <p
        className={`text-sm ${isPast ? "text-gray-400" : "text-gray-500"} mb-4`}
      >
        {event.description}
      </p>

      <div className="space-y-2 text-sm">
        <div className="flex items-center text-gray-600">
          <Calendar className="w-4 h-4 mr-2 text-blue-500" />
          <span>{formatDistanceToNow(event.date, { addSuffix: true })}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <MapPin className="w-4 h-4 mr-2 text-blue-500" />
          <span>{event.location}</span>
        </div>
      </div>

      {!isPast && (
        <button className="mt-4 w-full py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition duration-200">
          Register Now
        </button>
      )}
    </div>
  );
};

const FeaturedEventCard: React.FC<{ event: Event }> = ({ event }) => {
  return (
    <div className="bg-blue-700 text-white rounded-xl shadow-2xl overflow-hidden p-6 sm:p-10 mb-10">
      <div className="flex flex-col lg:flex-row lg:items-center">
        <div className="lg:w-1/3 bg-blue-600 rounded-lg p-6 flex justify-center items-center h-48 lg:h-auto mb-6 lg:mb-0 lg:mr-8">
          <Zap className="w-12 h-12 text-blue-300" />
          <h2 className="text-3xl font-extrabold ml-4">FEATURED</h2>
        </div>

        <div className="lg:w-2/3">
          <StatusBadge status={event.status} />
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 mb-4 leading-tight">
            {event.title}
          </h1>
          <p className="text-blue-200 mb-6">{event.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-blue-100">
            <div className="flex items-center text-sm font-medium">
              <Calendar className="w-5 h-5 mr-2" />
              {formatDistanceToNow(event.date, { addSuffix: true })}
            </div>
            <div className="flex items-center text-sm font-medium">
              <MapPin className="w-5 h-5 mr-2" />
              {event.location}
            </div>
            <div className="flex items-center text-sm font-medium">
              <Users className="w-5 h-5 mr-2" />
              {event.type} Event
            </div>
          </div>

          <Link
            href="#"
            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-blue-700 bg-white hover:bg-blue-50 transition duration-300 shadow-lg"
          >
            Secure Your Spot
          </Link>
        </div>
      </div>
    </div>
  );
};

const FilterSidebar: React.FC<{
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedType: EventType;
  setSelectedType: (type: EventType) => void;
  showPast: boolean;
  setShowPast: (show: boolean) => void;
}> = ({
  searchTerm,
  setSearchTerm,
  selectedType,
  setSelectedType,
  showPast,
  setShowPast,
}) => {
  const typeButtonClass = (type: EventType) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition duration-200 w-full text-left 
        ${
          selectedType === type
            ? "bg-blue-500 text-white hover:bg-blue-600 shadow-md"
            : "bg-white text-gray-700 hover:bg-gray-50"
        }`;

  return (
    <div className="lg:sticky lg:top-8 space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search event title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-3 pl-11 pr-4 border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-blue-500 transition duration-150"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Filter by Type</h3>
        <div className="space-y-2">
          {EVENT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={typeButtonClass(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Status Toggle */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Show Past Events</h3>
        <label className="flex items-center cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              className="hidden"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
            />
            <div
              className={`toggle__line w-10 h-6 rounded-full shadow-inner transition duration-200 ease-in-out ${
                showPast ? "bg-blue-500" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`toggle__dot absolute w-4 h-4 bg-white rounded-full shadow inset-y-0 left-0 transition duration-200 ease-in-out m-1 ${
                showPast ? "translate-x-4 bg-white" : "translate-x-0"
              }`}
            ></div>
          </div>
          <span className="ml-3 text-sm font-medium text-gray-700">
            {showPast ? "Showing Past Events" : "Hiding Past Events"}
          </span>
        </label>
      </div>
    </div>
  );
};

const EventsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<EventType>("All");
  const [showPast, setShowPast] = useState(true);

  const featuredEvent = MOCK_EVENTS.find((e) => e.status === "Featured");

  const filteredEvents = useMemo(() => {
    let list = MOCK_EVENTS.filter((event) => event.id !== featuredEvent?.id);

    if (selectedType !== "All") {
      list = list.filter((event) => event.type === selectedType);
    }

    if (!showPast) {
      list = list.filter((event) => event.status !== "Past");
    }

    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      list = list.filter(
        (event) =>
          event.title.toLowerCase().includes(lowerSearchTerm) ||
          event.description.toLowerCase().includes(lowerSearchTerm)
      );
    }

    list.sort((a, b) => {
      const aIsPast = a.status === "Past";
      const bIsPast = b.status === "Past";

      if (aIsPast && !bIsPast) return 1;
      if (!aIsPast && bIsPast) return -1;

      return a.date.getTime() - b.date.getTime();
    });

    return list;
  }, [searchTerm, selectedType, showPast, featuredEvent]);

  const upcomingFiltered = filteredEvents.filter((e) => e.status !== "Past");
  const pastFiltered = filteredEvents.filter((e) => e.status === "Past");

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Global Tech Event Hub
          </h1>
          <p className="text-xl text-gray-500 mt-1">
            Discover the next major tech events happening worldwide.
          </p>
        </header>

        {/* Featured Event Section */}
        {featuredEvent && <FeaturedEventCard event={featuredEvent} />}

        {/* Main Content Area with Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-12">
          {/* Sidebar Filters (3/12 width on large screens) */}
          <div className="lg:col-span-3">
            <FilterSidebar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              showPast={showPast}
              setShowPast={setShowPast}
            />
          </div>

          {/* Events List (9/12 width on large screens) */}
          <div className="lg:col-span-9 space-y-10">
            {/* Applied Filters Summary */}
            {(searchTerm || selectedType !== "All" || !showPast) && (
              <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-800 font-medium flex flex-wrap items-center space-x-2">
                <span>Active Filters:</span>
                {searchTerm && (
                  <span className="bg-blue-200 px-2 py-1 rounded-full flex items-center">
                    Search: {`"${searchTerm}"`}{" "}
                    <X
                      className="w-3 h-3 ml-1 cursor-pointer"
                      onClick={() => setSearchTerm("")}
                    />
                  </span>
                )}
                {selectedType !== "All" && (
                  <span className="bg-blue-200 px-2 py-1 rounded-full flex items-center">
                    Type: {selectedType}{" "}
                    <X
                      className="w-3 h-3 ml-1 cursor-pointer"
                      onClick={() => setSelectedType("All")}
                    />
                  </span>
                )}
                {!showPast && (
                  <span className="bg-blue-200 px-2 py-1 rounded-full flex items-center">
                    Hiding Past Events{" "}
                    <X
                      className="w-3 h-3 ml-1 cursor-pointer"
                      onClick={() => setShowPast(true)}
                    />
                  </span>
                )}
              </div>
            )}

            {/* Upcoming Events Section (Filtered) */}
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center">
                <Clock className="w-5 h-5 mr-3 text-blue-600" /> Filtered
                Upcoming Events ({upcomingFiltered.length})
              </h2>
              {upcomingFiltered.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingFiltered.map((event) => (
                    <EventListItem key={event.id} event={event} />
                  ))}
                </div>
              ) : (
                <p className="text-lg text-gray-500 p-6 bg-white rounded-xl shadow">
                  No upcoming events match your filters.
                </p>
              )}
            </div>

            {/* Past Events Section (Filtered) */}
            {showPast && pastFiltered.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-blue-600" /> Filtered
                  Past Events ({pastFiltered.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastFiltered.map((event) => (
                    <EventListItem key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Fallback for no results */}
            {upcomingFiltered.length === 0 && pastFiltered.length === 0 && (
              <div className="bg-yellow-100 p-6 rounded-xl text-center shadow-lg border border-yellow-200">
                <p className="text-xl font-semibold text-yellow-800">
                  No Events Found
                </p>
                <p className="text-yellow-700 mt-2">
                  Try clearing some filters or widening your search term.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventsPage;

"use client";

import React, { useState, useMemo } from "react";
import {
  MapPin,
  Building,
  Briefcase,
  Star,
  Trophy,
  Users,
  Zap,
  Calendar,
  TrendingUp,
  Cpu,
  Layers,
  Link,
  BookOpen,
  Clock,
  Globe,
} from "lucide-react";

// --- 1. Type Definitions and Mock Data ---

type CompanyRole =
  | "Hiring"
  | "Event Organizer"
  | "Startup Company"
  | "Partner"
  | "Other";
type Tab = "events" | "opportunities" | "articles";

interface Company {
  id: number;
  name: string;
  industry: string;
  city: string;
  roles: CompanyRole[];
  isFeatured: boolean;
  logoUrl: string;
  website: string;
  description: string;
}

interface Event {
  id: number;
  title: string;
  date: string;
  role: string; // e.g., 'Sponsor', 'Speaker'
}

interface Opportunity {
  id: number;
  title: string;
  type: string; // e.g., 'Full-Time', 'Internship', 'RFP'
  deadline: string;
}

interface Article {
  id: number;
  title: string;
  source: string;
  date: string;
  url: string;
}

interface Review {
  id: number;
  stars: number;
  comment: string;
  user: string;
  date: string;
}

// Map used for displaying roles
const roleIconMap: Record<CompanyRole, React.ReactNode> = {
  Hiring: <Briefcase className="w-4 h-4 mr-1.5" />,
  "Event Organizer": <Calendar className="w-4 h-4 mr-1.5" />,
  "Startup Company": <TrendingUp className="w-4 h-4 mr-1.5" />,
  Partner: <Users className="w-4 h-4 mr-1.5" />,
  Other: <Layers className="w-4 h-4 mr-1.5" />,
};

const roleColorMap: Record<CompanyRole, string> = {
  Hiring: "bg-yellow-100 text-yellow-800 border-yellow-300",
  "Event Organizer": "bg-blue-100 text-blue-800 border-blue-300",
  "Startup Company": "bg-green-100 text-green-800 border-green-300",
  Partner: "bg-blue-100 text-blue-800 border-blue-300",
  Other: "bg-gray-100 text-gray-700 border-gray-300",
};

// --- MOCK DATA ---
const currentCompany: Company = {
  id: 1,
  name: "InnovateX Labs",
  industry: "AI & Machine Learning",
  city: "Kigali",
  roles: ["Event Organizer", "Hiring", "Partner"],
  isFeatured: true,
  website: "https://innovatex.org",
  logoUrl: "https://placehold.co/150x60/5B21B6/ffffff?text=InnovateX",
  description:
    "InnovateX Labs is a cutting-edge research and development firm specializing in generative AI models and localized machine learning solutions for African markets. They are committed to fostering local talent and regularly host hackathons and mentorship programs.",
};

const mockEvents: Event[] = [
  {
    id: 1,
    title: "AI for Africa Summit 2024",
    date: "Oct 20, 2024",
    role: "Main Sponsor",
  },
  {
    id: 2,
    title: "Kigali Tech Meetup: ML Workshop",
    date: "Sep 05, 2024",
    role: "Host",
  },
  {
    id: 3,
    title: "Global FinTech Conference",
    date: "Aug 10, 2024",
    role: "Speaker",
  },
];

const mockOpportunities: Opportunity[] = [
  {
    id: 101,
    title: "Senior Data Scientist (Full-Time)",
    type: "Job",
    deadline: "Dec 31, 2024",
  },
  {
    id: 102,
    title: "AI Research Internship",
    type: "Internship",
    deadline: "Nov 15, 2024",
  },
  {
    id: 103,
    title: "Partnership: Localization RFP",
    type: "RFP",
    deadline: "Open",
  },
];

const mockArticles: Article[] = [
  {
    id: 201,
    title: "InnovateX Labs secures $10M seed funding",
    source: "TechCrunch Africa",
    date: "Oct 1, 2024",
    url: "#",
  },
  {
    id: 202,
    title: "Interview with CEO Jane Doe on the future of ML",
    source: "Kigali Daily",
    date: "Sep 25, 2024",
    url: "#",
  },
];

const initialReviews: Review[] = [
  {
    id: 1,
    stars: 5,
    comment: "Excellent technical leadership and great partners!",
    user: "Alice M.",
    date: "Oct 15, 2024",
  },
  {
    id: 2,
    stars: 4,
    comment: "Very active in the community. Highly recommend their workshops.",
    user: "Ben K.",
    date: "Oct 10, 2024",
  },
  {
    id: 3,
    stars: 5,
    comment: "Super relevant job openings in AI.",
    user: "Chris L.",
    date: "Sep 28, 2024",
  },
];

// --- 2. Helper Components ---

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  const stars = [];
  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <Star key={`f${i}`} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
    );
  }
  if (hasHalfStar) {
    // Simple representation of a half star
    stars.push(
      <Star
        key="h"
        className="w-5 h-5 fill-yellow-500 text-yellow-500 opacity-50"
      />
    );
  }
  for (let i = 0; i < emptyStars; i++) {
    stars.push(<Star key={`e${i}`} className="w-5 h-5 text-gray-300" />);
  }
  return <div className="flex space-x-0.5">{stars}</div>;
};

// --- 3. Rating & Review Submission Component ---

const RatingSection: React.FC<{ initialReviews: Review[] }> = ({
  initialReviews,
}) => {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.stars, 0);
    return parseFloat((total / reviews.length).toFixed(1));
  }, [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRating === 0 || newComment.trim() === "") {
      console.error("Please provide a rating and a comment.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      // Simulate API call delay
      const newReview: Review = {
        id: Date.now(),
        stars: newRating,
        comment: newComment.trim(),
        user: "Anonymous User", // Mock user
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };
      setReviews([newReview, ...reviews]);
      setNewRating(0);
      setNewComment("");
      setIsSubmitting(false);
      console.log("Review submitted successfully!");
    }, 800);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
        <Star className="w-6 h-6 mr-2 text-yellow-500" />
        Ratings & Reviews ({reviews.length})
      </h3>

      {/* Average Rating Display */}
      <div className="flex items-end mb-6 border-b pb-4">
        <span className="text-6xl font-extrabold text-gray-900 mr-4">
          {averageRating}
        </span>
        <div>
          <StarRating rating={averageRating} />
          <p className="text-sm text-gray-500 mt-1">
            out of 5 based on {reviews.length} reviews
          </p>
        </div>
      </div>

      {/* Submission Form */}
      <div className="mb-8 p-4 bg-gray-50 rounded-lg border">
        <h4 className="font-semibold text-lg mb-3">Leave Your Rating</h4>
        <form onSubmit={handleSubmit}>
          <div className="flex items-center mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-6 h-6 cursor-pointer transition duration-150 ${
                  star <= newRating
                    ? "fill-yellow-500 text-yellow-500"
                    : "text-gray-300 hover:text-yellow-400"
                }`}
                onClick={() => setNewRating(star)}
              />
            ))}
          </div>
          <textarea
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 mb-3 text-sm"
            rows={3}
            placeholder="Share your experience (e.g., quality of opportunities, community involvement)..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            required
          ></textarea>
          <button
            type="submit"
            className={`w-full py-2 rounded-lg text-white font-semibold transition duration-200 ${
              isSubmitting
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {reviews.slice(0, 5).map((review) => (
          <div key={review.id} className="border-t pt-4">
            <div className="flex justify-between items-center mb-1">
              <StarRating rating={review.stars} />
              <span className="text-xs text-gray-400">{review.date}</span>
            </div>
            <p className="text-gray-800 mb-1 text-sm">{review.comment}</p>
            <p className="text-xs font-medium text-gray-600">— {review.user}</p>
          </div>
        ))}
        {reviews.length > 5 && (
          <div className="text-center text-sm text-blue-600 cursor-pointer hover:text-blue-800 pt-2">
            View all {reviews.length} reviews...
          </div>
        )}
      </div>
    </div>
  );
};

// --- 4. Main Activity Content Component ---

const ActivityContent: React.FC<{ activeTab: Tab }> = ({ activeTab }) => {
  let content: React.ReactNode;

  switch (activeTab) {
    case "events":
      content = (
        <ul className="space-y-4">
          {mockEvents.map((event) => (
            <li
              key={event.id}
              className="p-4 border border-blue-100 rounded-lg bg-blue-50 flex items-start"
            >
              <Calendar className="w-5 h-5 text-blue-600 mt-1 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-900">
                  {event.title}
                </h4>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <Clock className="w-4 h-4 mr-1.5 text-blue-400" />
                  {event.date} | Role:{" "}
                  <span className="ml-1 font-medium text-blue-700">
                    {event.role}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      );
      break;
    case "opportunities":
      content = (
        <ul className="space-y-4">
          {mockOpportunities.map((opp) => (
            <li
              key={opp.id}
              className="p-4 border border-green-100 rounded-lg bg-green-50 flex items-start"
            >
              <Briefcase className="w-5 h-5 text-green-600 mt-1 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-900">
                  {opp.title}
                </h4>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 mr-1.5 text-green-400" />
                  Type:{" "}
                  <span className="ml-1 font-medium text-green-700">
                    {opp.type}
                  </span>{" "}
                  | Deadline: {opp.deadline}
                </p>
              </div>
            </li>
          ))}
        </ul>
      );
      break;
    case "articles":
      content = (
        <ul className="space-y-4">
          {mockArticles.map((article) => (
            <li
              key={article.id}
              className="p-4 border border-yellow-100 rounded-lg bg-yellow-50 flex items-start"
            >
              <BookOpen className="w-5 h-5 text-yellow-600 mt-1 mr-4 flex-shrink-0" />
              <div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-lg text-gray-900 hover:text-yellow-700 transition duration-150"
                >
                  {article.title}
                </a>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <Globe className="w-4 h-4 mr-1.5 text-yellow-400" />
                  Source: {article.source} on {article.date}
                </p>
              </div>
            </li>
          ))}
        </ul>
      );
      break;
  }

  return <div className="mt-6">{content}</div>;
};

// --- 5. Main Profile Page Component ---

const CompanyProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("events");

  // Tab configuration for display
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "events", label: "Events Participated", count: mockEvents.length },
    {
      id: "opportunities",
      label: "Opportunities",
      count: mockOpportunities.length,
    },
    { id: "articles", label: "News & Articles", count: mockArticles.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* --- Profile Header --- */}
      <div className="bg-blue-700 text-white pt-16 pb-20 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <img
            src={currentCompany.logoUrl}
            alt={`${currentCompany.name} Logo`}
            className="h-16 w-16 object-contain bg-white p-2 rounded-lg mr-6 flex-shrink-0 border-2 border-yellow-400"
          />
          <div>
            <h1 className="text-4xl font-extrabold flex items-center mb-1">
              {currentCompany.name}
              {currentCompany.isFeatured && (
                <Zap className="w-6 h-6 ml-3 fill-yellow-400 text-yellow-400" />
              )}
            </h1>
            <p className="text-blue-200 text-lg flex items-center">
              <Cpu className="w-5 h-5 mr-2" /> {currentCompany.industry}
            </p>
          </div>
        </div>
      </div>

      {/* --- Main Content Area --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* --- LEFT COLUMN: Description & Activity Tabs --- */}
          <div className="lg:col-span-2 space-y-8">
            {/* Summary Card */}
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Company Overview
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {currentCompany.description}
              </p>

              {/* Key Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <p className="text-gray-700 flex items-center">
                  <MapPin className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="font-semibold mr-1">Location:</span>{" "}
                  {currentCompany.city}
                </p>
                <a
                  href={currentCompany.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 flex items-center transition duration-150"
                >
                  <Link className="w-5 h-5 mr-2" />
                  <span className="font-semibold mr-1">Website:</span>{" "}
                  {currentCompany.website}
                </a>
              </div>

              {/* Roles */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Ecosystem Roles:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentCompany.roles.map((role) => (
                    <span
                      key={role}
                      className={`text-sm font-medium px-4 py-1.5 rounded-full border ${roleColorMap[role]} flex items-center shadow-sm`}
                    >
                      {roleIconMap[role]} {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Tabs */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                                                whitespace-nowrap py-3 px-1 border-b-2 font-medium text-lg transition duration-200
                                                ${
                                                  activeTab === tab.id
                                                    ? "border-blue-500 text-blue-600"
                                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                                }
                                            `}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </nav>
              </div>
              <ActivityContent activeTab={activeTab} />
            </div>
          </div>

          {/* --- RIGHT COLUMN: Rating System --- */}
          <div className="lg:col-span-1">
            <RatingSection initialReviews={initialReviews} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfilePage;

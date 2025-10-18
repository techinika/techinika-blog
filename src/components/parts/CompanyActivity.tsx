"use client";

import {
  CompanyTab,
  EventInterface,
  Opportunity,
  SmallArticle,
} from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import {
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Globe,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

export const ActivityContent: React.FC<{
  activeTab: CompanyTab;
  events: EventInterface[];
  articles: SmallArticle[];
  opportunities: Opportunity[];
}> = ({ activeTab, events, articles, opportunities }) => {
  let content: React.ReactNode;

  switch (activeTab) {
    case "events":
      content = (
        <ul className="space-y-4">
          {events.map((event) => (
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
                  {event.created_at} | Role:{" "}
                  <span className="ml-1 font-medium text-blue-700">
                    {/* {event.role} */}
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
          {opportunities.map((opp) => (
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
                  Type:{" "}
                  <span className="ml-1 font-medium text-green-700">
                    {opp.type}
                  </span>{" "}
                  | Expires:{" "}
                  {formatDistanceToNow(new Date(opp.expires_at ?? new Date()), {
                    addSuffix: true,
                  })}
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
          {articles.map((article) => (
            <li
              key={article.id}
              className="p-4 border border-yellow-100 rounded-lg bg-yellow-50 flex items-start"
            >
              <BookOpen className="w-5 h-5 text-yellow-600 mt-1 mr-4 flex-shrink-0" />
              <div>
                <Link
                  href={`/${article?.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-lg text-gray-900 hover:text-yellow-700 transition duration-150"
                >
                  {article.title}
                </Link>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <Globe className="w-4 h-4 mr-1.5 text-yellow-400" />
                  Published:{" "}
                  {formatDistanceToNow(article?.created_at, {
                    addSuffix: true,
                  })}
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

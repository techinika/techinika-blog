
import { CompanyRole, FeaturedStartup } from "@/types/company";
import {
  Briefcase,
  Calendar,
  Cpu,
  Layers,
  MapPin,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";

const roleIconMap: Record<CompanyRole, React.ReactNode> = {
  Hiring: <Briefcase className="w-4 h-4 mr-1.5" />,
  "Event Organizer": <Calendar className="w-4 h-4 mr-1.5" />,
  "Startup Company": <TrendingUp className="w-4 h-4 mr-1.5" />,
  Partner: <Users className="w-4 h-4 mr-1.5" />,
  Other: <Layers className="w-4 h-4 mr-1.5" />,
};

const roleColorMap: Record<CompanyRole, string> = {
  Hiring: "bg-yellow-100 text-yellow-800",
  "Event Organizer": "bg-blue-100 text-primary",
  "Startup Company": "bg-green-100 text-green-800",
  Partner: "bg-blue-100 text-primary",
  Other: "bg-gray-100 text-gray-700",
};

export const CompanyCard: React.FC<{
  company: FeaturedStartup;
  isFeatured?: boolean;
}> = ({ company, isFeatured = false }) => {
  return (
    <Link
      href={`/companies/${company?.slug}`}
      rel="noopener noreferrer"
      className={`p-6 rounded-xl transition duration-300 transform h-full flex flex-col justify-between 
                ${
                  isFeatured
                    ? "bg-white border-2 border-yellow-400 shadow-xl hover:shadow-2xl hover:scale-[1.02]"
                    : "bg-white border border-gray-100 shadow-lg hover:shadow-xl hover:scale-[1.01]"
                }`}
    >
      <div className="flex justify-between items-start mb-4">
        <img
          src={company.logo_url ?? ""}
          alt={`${company.name} Logo`}
          className="h-10 w-20 object-cover rounded"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = `https://placehold.co/100x40/D1D5DB/1F2937?text=${
              company.name.split(" ")[0]
            }`;
          }}
        />
        {isFeatured && (
          <div className="flex items-center text-sm font-bold text-yellow-700 bg-yellow-100 rounded-full px-3 py-1">
            <Zap className="w-4 h-4 mr-1 fill-yellow-500" /> TOP FEATURE
          </div>
        )}
      </div>

      <div>
        <h3 className="text-2xl font-extrabold text-gray-900 mt-2">
          {company.name}
        </h3>
        <p className="text-sm text-gray-500 flex items-center mb-2">
          <Cpu className="w-4 h-4 mr-1.5 text-pink-500" />
          {company.industry}
        </p>
        <p className="text-sm text-gray-500 flex items-center mb-4">
          <MapPin className="w-4 h-4 mr-1.5 text-primary" />
          {company.country}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
        {(company.roles as CompanyRole[]).map((role, idx) => (
          <span
            key={`${role}-${idx}`}
            className={`text-xs font-medium px-3 py-1 rounded-full ${roleColorMap[role]} flex items-center`}
          >
            {roleIconMap[role]} {role}
          </span>
        ))}
      </div>
    </Link>
  );
};

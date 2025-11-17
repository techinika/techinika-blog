import Link from "next/link";
import { Button } from "../ui/button";
import { ArrowRight, Loader2, Zap } from "lucide-react";
import { isExpired } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Opportunity } from "@/types/opportunity";
import { getOpportunities } from "@/supabase/crud/GET/opportunity";

const OpportunityCard = ({ opportunity }: { opportunity: Opportunity }) => {
  const expired = isExpired(new Date(opportunity.expires_at ?? new Date()));
  const timeLeft = Math.ceil(
    (new Date(opportunity.expires_at ?? new Date()).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24)
  );

  const statusClasses = expired
    ? "bg-red-100 text-red-700"
    : timeLeft <= 7
    ? "bg-yellow-100 text-yellow-700"
    : "bg-green-100 text-green-700";

  const timeLabel = expired
    ? "Expired"
    : timeLeft <= 7
    ? `${timeLeft} days left`
    : opportunity.type;

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg flex flex-col justify-between border border-gray-100 hover:shadow-xl transition duration-300 transform hover:-translate-y-0.5">
      <div className="mb-4">
        <h4 className="text-lg font-semibold text-gray-900 leading-snug">
          {opportunity.title}
        </h4>
        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
          {opportunity.description}
        </p>
      </div>

      <div className="flex justify-between items-center text-xs mt-auto pt-2 border-t border-gray-50">
        <span
          className={`px-2 py-0.5 rounded-full font-medium ${statusClasses}`}
        >
          {timeLabel}
        </span>
        <Link href={`/opportunities/${opportunity?.slug}`}>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:bg-blue-50 p-1.5 h-auto"
          >
            Details <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export const OpportunitySection = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getOpportunities();
        setOpportunities(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const latestOpportunities = opportunities
    .filter((opp) => !isExpired(new Date(opp.expires_at ?? new Date())))
    .sort((a, b) => {
      const aTime = a.expires_at ? new Date(a.expires_at).getTime() : 0;
      const bTime = b.expires_at ? new Date(b.expires_at).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 6);

  if (loading)
    return (
      <div className="flex items-center justify-center mt-8 text-primary">
        <Loader2 className="animate-spin w-5 h-5 mr-2" />
        <p className="text-sm text-gray-500">Loading opportunities...</p>
      </div>
    );

  return (
    <section className="py-16 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-6">
        <div className="flex justify-between items-end mb-10 border-b pb-3">
          <div className="flex flex-col">
            <p className="text-sm font-bold text-primary uppercase tracking-wider flex items-center">
              <Zap className="w-4 h-4 mr-2" /> Latest Listings
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-1">
              New Opportunities
            </h2>
          </div>

          <Link href={"/opportunities"}>
            <Button className="hidden sm:flex bg-blue-50 text-primary hover:bg-blue-100 transition duration-300">
              View All <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestOpportunities.length > 0 ? (
            latestOpportunities.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-xl shadow-inner text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-rocket-with-flag text-gray-400 mb-4"
              >
                <path d="M12.44 19.82a6 6 0 1 0-8.6-8.6M12.44 19.82a6 6 0 0 1-8.6-8.6" />
                <path d="M11 13a4 4 0 0 1-1.4-8.8" />
                <path d="m14 6-4 4" />
                <path d="m14 6a2 2 0 1 0 2.83-2.83L14 6Z" />
                <path d="M22 17H10V7h12l-5 5-5 5" />
              </svg>
              <p className="text-lg font-semibold mb-2">Need opportunities? </p>
              <p className="text-center">
                No new opportunities available, check back later.
              </p>
            </div>
          )}
        </div>

        <div className="sm:hidden mt-10 text-center">
          <Link href={"/opportunities"}>
            <Button className="bg-primary text-white hover:bg-primary px-6 py-3 shadow-lg">
              Explore More Opportunities <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

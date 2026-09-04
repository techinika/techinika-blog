import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { Opportunity } from "@/types/opportunity";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "@/components/parts/opportunities/OpportunityCard";

export const OpportunitySection = ({
  opportunities,
}: {
  opportunities: Opportunity[];
}) => {
  if (!opportunities || opportunities.length === 0) return null;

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
          {opportunities.length > 0 ? (
            opportunities.slice(0, 6).map((opp) => (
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

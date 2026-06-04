import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { FeaturedStartup } from "@/types/company";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function FeaturedStartupBlock({
  startup,
}: {
  startup: FeaturedStartup | null;
}) {
  if (!startup) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center text-center">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <Award className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-bold mb-1">No Startup Featured Today</h3>
        <p className="text-sm text-gray-600">
          Check back soon to see which startup we are highlighting next!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center  space-x-2 mb-2">
        <h3 className="text-xl font-bold">{startup.name}</h3>
        <Badge className="bg-primary">Featured Company</Badge>
      </div>
      <p className="text-gray-600 mb-4 text-sm">
        {startup.description.slice(0, 150)}
        {startup.description.length > 150 ? "..." : ""}
      </p>
      <Separator className="my-4" />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
        <Link
          key={startup?.id}
          href={`/companies/${startup?.slug}`}
          className="flex items-center text-primary hover:underline transition-colors font-bold"
          rel="noopener"
        >
          <ArrowUpRight className="h-3 w-3 mr-1" />
          Learn More
        </Link>
      </div>
    </div>
  );
}

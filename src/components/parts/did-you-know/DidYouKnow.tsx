import Link from "next/link";
import { Lightbulb, CalendarDays } from "lucide-react";
import { DidYouKnow } from "@/types/article";
import { Badge } from "@/components/ui/badge";

export function DidYouKnowCard({
  didYouKnow,
}: {
  didYouKnow: DidYouKnow | null;
}) {
  if (!didYouKnow) {
    return (
      <div className="bg-gray-100 p-6 rounded-lg shadow-inner flex flex-col items-center text-center">
        <div className="p-4 bg-gray-200 rounded-full mb-4">
          <CalendarDays className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-bold mb-1">Nothing new today!</h3>
        <p className="text-sm text-gray-600">
          Check back tomorrow for the next fact.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 p-6 rounded-lg shadow-inner hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
          <h3 className="text-lg font-bold">{didYouKnow.title}</h3>
        </div>
        <Badge className="bg-primary">Did you Know?</Badge>
      </div>
      <p className="text-sm text-gray-600 mb-4">{didYouKnow.summary}</p>
      <Link
        href={`/did-you-know/${didYouKnow?.slug}`}
        className="text-primary hover:underline text-sm font-semibold"
        target="_blank"
        rel="noopener noreferrer"
      >
        Learn More &rarr;
      </Link>
    </div>
  );
}

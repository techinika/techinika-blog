import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredStartup } from "@/content/articles";
import { Separator } from "../ui/separator";

export function FeaturedStartupBlock() {
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300">
      <h3 className="text-xl font-bold mb-2">Featured Startup</h3>
      <p className="text-gray-600 mb-4 text-sm">
        {featuredStartup.description}
      </p>
      <Separator className="my-4" />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
        {featuredStartup.learnMore.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="flex items-center text-primary hover:underline transition-colors"
          >
            <ArrowUpRight className="h-3 w-3 mr-1" />
            {item.title}
          </Link>
        ))}
      </div>
    </div>
  );
}

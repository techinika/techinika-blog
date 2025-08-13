import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { trendingTechnologies } from "@/content/articles";

export function TrendingTech() {
  return (
    <div className="my-12">
      <h2 className="text-2xl font-bold mb-6">Trending Technologies</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {trendingTechnologies.map((tech) => (
          <div
            key={tech.name}
            className="border rounded-lg p-6 shadow-md hover:shadow-xl transition-shadow duration-300"
          >
            <h3 className="text-lg font-semibold mb-2">{tech.name}</h3>
            <p className="text-sm text-gray-600 mb-4">{tech.description}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium mt-auto pt-4 border-t">
              {tech.learnMore.map((item) => (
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
        ))}
      </div>
    </div>
  );
}

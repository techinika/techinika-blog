
import { TrendingTechnology } from "@/types/technology";
import { Star } from "lucide-react";
import Image from "next/image";

export const TechCard = ({ tech }: { tech: TrendingTechnology }) => {
  const avgRating =
    (tech?.avg_adaptability +
      tech?.avg_difficulty +
      tech?.avg_innovation +
      tech?.avg_practicability +
      tech?.avg_usefulness) /
    5;
  return (
    <div className="flex flex-col p-6 h-full bg-white border border-gray-100 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-[1.02] cursor-pointer">
      <Image
        src={tech?.icon ?? ""}
        alt={`${tech.name} Logo`}
        width={64}
        height={64}
        className="w-16 h-16 object-contain mb-4 rounded-lg bg-gray-50 border p-1"
      />
      <h3 className="text-xl font-bold text-gray-900 mb-2">{tech.name}</h3>
      <p className="text-sm text-gray-600 grow mb-4 line-clamp-2">
        {tech.description}
      </p>
      <div className="flex items-center pt-3 border-t border-gray-100">
        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400 mr-1" />
        <span className="text-base font-semibold text-gray-800">
          {avgRating.toFixed(1)}
        </span>
        <span className="text-sm text-gray-400 ml-1">/ 5.0</span>
        <span className="ml-auto text-primary font-medium text-sm">
          View & Rate &rarr;
        </span>
      </div>
    </div>
  );
};

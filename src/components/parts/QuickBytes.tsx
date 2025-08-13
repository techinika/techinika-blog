import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { quickByte } from "@/content/articles";

export function QuickBytesCard() {
  return (
    <div className="bg-gray-100 p-6 rounded-lg shadow-inner hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center mb-2">
        <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
        <h3 className="text-lg font-bold">{quickByte.title}</h3>
      </div>
      <p className="text-sm text-gray-600 mb-4">{quickByte.content}</p>
      {quickByte.link && (
        <Link
          href={quickByte.link}
          className="text-primary hover:underline text-sm font-semibold"
        >
          Learn More &rarr;
        </Link>
      )}
    </div>
  );
}

import { FeaturedStartup } from "@/types/article";
import { Handshake } from "lucide-react";
import Link from "next/link";

export const PartnersSection: React.FC<{ partners: FeaturedStartup[] }> = ({
  partners,
}) => (
  <div className="mt-16 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
    <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center flex justify-center items-center">
      <Handshake className="w-7 h-7 mr-3 text-primary" /> Our Valued Partners
    </h2>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-center">
      {partners.map((partner, index) => (
        <Link
          key={index}
          href={partner?.website}
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 flex justify-center items-center h-20 transition duration-300 transform hover:scale-105"
          title={`Visit ${partner.name}`}
        >
          <img
            src={partner?.logo_url ?? ""}
            alt={`${partner.name} Logo`}
            className="max-h-full max-w-full object-contain filter grayscale hover:grayscale-0"
          />
        </Link>
      ))}
    </div>
  </div>
);


import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Handshake } from "lucide-react";
import { PartnerType } from "@/types/event";

export const PartnersSection: React.FC<{ partners: PartnerType[] }> = ({
  partners,
}) => {
  if (!partners || partners.length === 0) return null;

  const organizers = partners.filter(
    (p) => p.relationship?.toLowerCase() === "organizer"
  );
  const sponsors = partners.filter(
    (p) => p.relationship?.toLowerCase() === "sponsor"
  );
  const generalPartners = partners.filter(
    (p) => p.relationship?.toLowerCase() === "partner"
  );

  const renderPartnerGroup = (title: string, list: PartnerType[]) =>
    list.length > 0 && (
      <div className="mb-12">
        <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-start border-b pb-2">
          {title}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-center mt-3">
          {list.map((partner) => (
            <Link
              key={partner.id}
              href={partner.company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 flex justify-center items-center flex-col gap-1 text-center h-24 transition duration-300 transform hover:scale-105"
              title={`Visit ${partner.company.name}`}
            >
              <Image
                src={partner.company.image?.url ?? partner.company.logo_url ?? "/techinika.png"}
                alt={`${partner.company.name || "Partner"} Logo`}
                width={120}
                height={64}
                className="max-h-16 max-w-full object-contain filter grayscale hover:grayscale-0 transition duration-300"
              />
              <p className="font-medium text-gray-700 mt-1">
                {partner.company.name}
              </p>
            </Link>
          ))}
        </div>
      </div>
    );

  return (
    <div className="mt-16 bg-white p-8 rounded-xl border border-gray-200 border border-gray-100">
      <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center flex justify-center items-center">
        <Handshake className="w-7 h-7 mr-3 text-primary" /> Our Valued Partners
      </h2>

      {renderPartnerGroup("Co-Organizers", organizers)}
      {renderPartnerGroup("Sponsors", sponsors)}
      {renderPartnerGroup("Partners", generalPartners)}
    </div>
  );
};

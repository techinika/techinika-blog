import React from "react";
import Image from "next/image";
import { Handshake } from "lucide-react";
import { PartnerType } from "@/types/event";
import { normalizeHttpUrl } from "@/lib/utils";

export const PartnersSection: React.FC<{ partners: PartnerType[] }> = ({
  partners,
}) => {
  const validPartners = (partners ?? []).filter((p) => p?.company?.name);
  if (validPartners.length === 0) return null;

  const organizers = validPartners.filter(
    (p) => p.relationship?.toLowerCase() === "organizer",
  );
  const sponsors = validPartners.filter(
    (p) => p.relationship?.toLowerCase() === "sponsor",
  );
  const generalPartners = validPartners.filter(
    (p) =>
      p.relationship?.toLowerCase() !== "organizer" &&
      p.relationship?.toLowerCase() !== "sponsor",
  );

  const renderPartnerGroup = (title: string, list: PartnerType[]) =>
    list.length > 0 && (
      <div className="mb-8 last:mb-0">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-4">
          {title}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {list.map((partner) => {
            const safeWebsite = normalizeHttpUrl(partner.company?.website);
            const logoUrl =
              partner.company.image?.url ??
              partner.company.logo_url ??
              "/techinika.png";

            const cardContent = (
              <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors flex flex-col items-center justify-center gap-2 text-center h-28">
                <div className="relative h-12 w-28">
                  <Image
                    src={logoUrl}
                    alt={`${partner.company.name} logo`}
                    fill
                    referrerPolicy="no-referrer"
                    sizes="112px"
                    className="object-contain"
                  />
                </div>
                <p className="text-xs font-semibold text-slate-700 truncate w-full">
                  {partner.company.name}
                </p>
              </div>
            );

            if (safeWebsite) {
              return (
                <a
                  key={partner.id}
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Visit ${partner.company.name}`}
                >
                  {cardContent}
                </a>
              );
            }

            return <div key={partner.id}>{cardContent}</div>;
          })}
        </div>
      </div>
    );

  return (
    <section className="mt-16 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
      <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight mb-8 flex items-center gap-2.5">
        <Handshake className="w-5 h-5 text-primary" /> Partners &amp; Sponsors
      </h2>

      {renderPartnerGroup("Co-Organizers", organizers)}
      {renderPartnerGroup("Sponsors", sponsors)}
      {renderPartnerGroup("Partners", generalPartners)}
    </section>
  );
};

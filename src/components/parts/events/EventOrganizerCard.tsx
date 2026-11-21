import { normalizeHttpUrl } from "@/lib/utils";
import { FeaturedStartup } from "@/types/company";
import { Building, Globe, Mail } from "lucide-react";
import Link from "next/link";

export const OrganizerContact = ({
  organizer,
}: {
  organizer: FeaturedStartup;
}) => {
  const safeWebsite = normalizeHttpUrl(organizer?.website);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
      <h3 className="text-lg font-bold text-slate-950 mb-4">Organizer</h3>
      <div className="space-y-4 text-sm">
        <div className="flex items-start gap-3 text-slate-700">
          <Building className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-900">Organization</div>
            {organizer?.slug ? (
              <Link
                href={`/companies/${organizer.slug}`}
                className="text-primary hover:underline break-words font-medium"
              >
                {organizer.name}
              </Link>
            ) : (
              <span className="text-slate-700 break-words font-medium">
                {organizer?.name}
              </span>
            )}
          </div>
        </div>

        {organizer?.email && (
          <div className="flex items-start gap-3 text-slate-700">
            <Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-slate-900">Email</div>
              <a
                href={`mailto:${organizer.email}`}
                className="text-primary hover:underline break-all"
              >
                {organizer.email}
              </a>
            </div>
          </div>
        )}

        {safeWebsite && (
          <div className="flex items-start gap-3 text-slate-700">
            <Globe className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-slate-900">Website</div>
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all"
              >
                {safeWebsite.replace(/^https?:\/\//, "")}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

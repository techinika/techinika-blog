import { FeaturedStartup } from "@/types/company";
import { Building, Globe, Mail } from "lucide-react";
import Link from "next/link";

export const OrganizerContact = ({
  organizer,
}: {
  organizer: FeaturedStartup;
}) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
    <div className="space-y-3">
      <div className="flex items-center text-gray-700">
        <Building className="w-5 h-5 mr-3 text-primary shrink-0" />
        <div>
          <div className="font-semibold">Organizer</div>
          <Link
            href={`/companies/${organizer.slug}`}
            className="text-sm text-primary hover:text-primary wrap-break-word"
            target="_blank"
            rel="noopener noreferrer"
          >
            {organizer.name}
          </Link>
        </div>
      </div>
      <div className="flex items-center text-gray-700">
        <Mail className="w-5 h-5 mr-3 text-primary shrink-0" />
        <div>
          <div className="font-semibold">Email</div>
          <Link
            href={`mailto:${organizer?.email}`}
            className="text-sm text-primary hover:text-primary wrap-break-word"
          >
            {organizer.email}
          </Link>
        </div>
      </div>

      <div className="flex items-center text-gray-700">
        <Globe className="w-5 h-5 mr-3 text-primary shrink-0" />
        <div>
          <div className="font-semibold">Website</div>
          <Link
            href={organizer?.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:text-primary wrap-break-word"
          >
            {organizer.website.replace(/https?:\/\//, "")}
          </Link>
        </div>
      </div>
      <div className="pt-2 border-t border-gray-100">
        <div className="text-xs font-semibold text-gray-500">
          Contact Person:
        </div>
        <div className="text-sm font-medium text-gray-700">
          {/* {organizer.contactPerson} */}
        </div>
      </div>
    </div>
  </div>
);

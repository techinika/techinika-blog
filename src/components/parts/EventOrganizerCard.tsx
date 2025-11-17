import { FeaturedStartup } from "@/types/company";
import { Globe, Mail, User } from "lucide-react";
import Link from "next/link";

export const OrganizerContact = ({
  organizer,
}: {
  organizer: FeaturedStartup;
}) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
    <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2 flex items-center">
      <User className="w-5 h-5 mr-2 text-primary" /> Organizer: {organizer.name}
    </h3>
    <div className="space-y-3">
      <div className="flex items-center text-gray-700">
        <Mail className="w-5 h-5 mr-3 text-primary flex-shrink-0" />
        <div>
          <div className="font-semibold">Email</div>
          <Link
            href={`mailto:${organizer?.email}`}
            className="text-sm text-primary hover:text-primary break-words"
          >
            {organizer.email}
          </Link>
        </div>
      </div>

      <div className="flex items-center text-gray-700">
        <Globe className="w-5 h-5 mr-3 text-primary flex-shrink-0" />
        <div>
          <div className="font-semibold">Website</div>
          <Link
            href={organizer?.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:text-primary break-words"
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

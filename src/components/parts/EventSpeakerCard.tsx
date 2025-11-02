import { Speaker } from "@/types/event";
import Link from "next/link";

export const SpeakerCard: React.FC<{ speaker: Speaker }> = ({ speaker }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition duration-300 border border-gray-100">
    <img
      src={speaker?.profile_picture ?? ""}
      alt={speaker?.name}
      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-primary"
    />
    <h3 className="text-lg font-bold text-gray-900">{speaker.name}</h3>
    <p className="text-sm text-primary font-medium">{speaker.title}</p>
    <p className="text-xs text-gray-500 mt-1">
      {speaker?.organization?.name ?? speaker?.org_name}
    </p>
    <Link
      href="#"
      className="text-primary hover:text-primary text-sm mt-3 inline-block"
    >
      View Bio
    </Link>
  </div>
);

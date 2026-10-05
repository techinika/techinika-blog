import Image from "next/image";
import { Speaker } from "@/types/event";

export const SpeakerCard: React.FC<{ speaker: Speaker }> = ({ speaker }) => (
  <div className="bg-white p-6 rounded-xl border border-gray-200 text-center hover:shadow-xl transition duration-300 border border-gray-100">
    <Image
      src={speaker?.profile_picture || "/techinika.png"}
      alt={speaker?.name || "Event speaker"}
      width={96}
      height={96}
      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-primary"
    />
    <h3 className="text-lg font-bold text-gray-900">{speaker.name}</h3>
    <p className="text-sm text-primary font-medium">{speaker.title}</p>
    <p className="text-xs text-gray-500 mt-1">
      {speaker?.organization?.name ?? speaker?.org_name}
    </p>
  </div>
);

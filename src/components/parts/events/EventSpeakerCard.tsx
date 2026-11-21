import Image from "next/image";
import { Speaker } from "@/types/event";

export const SpeakerCard: React.FC<{ speaker: Speaker }> = ({ speaker }) => (
  <article className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center">
    <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 mb-4">
      <Image
        src={speaker?.profile_picture || "/techinika.png"}
        alt={speaker?.name || "Event speaker"}
        fill
        referrerPolicy="no-referrer"
        sizes="80px"
        className="object-cover"
      />
    </div>
    <h3 className="text-base font-bold text-slate-950">{speaker.name}</h3>
    {speaker.title && (
      <p className="text-sm text-primary font-medium mt-0.5">{speaker.title}</p>
    )}
    {(speaker?.organization?.name || speaker?.org_name) && (
      <p className="text-xs text-slate-500 mt-1">
        {speaker?.organization?.name ?? speaker?.org_name}
      </p>
    )}
    {speaker?.bio && (
      <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed">
        {speaker.bio}
      </p>
    )}
  </article>
);

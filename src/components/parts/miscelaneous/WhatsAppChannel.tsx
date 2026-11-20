import { MessageCircle } from "lucide-react";
import Link from "next/link";

function WhatsAppChannel() {
  return (
    <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200/80">
      <h4 className="font-bold text-emerald-950 flex items-center gap-2 mb-2 text-sm sm:text-base">
        <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>WhatsApp Channel</span>
      </h4>
      <p className="text-sm text-emerald-900/80 leading-relaxed mb-4">
        Follow our official channel for instant alerts on new stories, grants,
        and tech events.
      </p>
      <Link
        href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-block py-2.5 px-4 rounded-xl text-center text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
      >
        Follow on WhatsApp
      </Link>
    </div>
  );
}

export default WhatsAppChannel;

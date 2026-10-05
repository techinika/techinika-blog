import { MessageCircle } from "lucide-react";
import Link from "next/link";

function WhatsAppChannel() {
  return (
    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
      <h4 className="flex items-center gap-1.5 text-sm font-bold text-green-800">
        <MessageCircle className="size-4" />
        Stay Updated
      </h4>
      <p className="mt-1 text-xs text-green-700">
        Instant alerts on new posts, events and opportunities.
      </p>
      <Link
        href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block w-full rounded-lg bg-green-600 py-2 text-center text-xs font-bold text-white transition hover:bg-green-700"
      >
        Follow on WhatsApp
      </Link>
    </div>
  );
}

export default WhatsAppChannel;

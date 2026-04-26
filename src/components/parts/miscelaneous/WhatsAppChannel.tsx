import { MessageCircle } from "lucide-react";
import Link from "next/link";

function WhatsAppChannel() {
  return (
    <div className="bg-green-50 p-6 rounded-xl border border-green-200 shadow-md">
      <h4 className="font-bold text-green-800 flex items-center space-x-2 mb-2">
        <MessageCircle className="w-5 h-5" />
        &nbsp;&nbsp;Stay Updated!
      </h4>
      <p className="text-sm text-green-700 mb-4">
        Follow our official WhatsApp Channel for instant alerts on new grants,
        tenders, and job postings.
      </p>
      <Link
        href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-block py-2 rounded-lg text-center font-bold text-white bg-green-600 hover:bg-green-700 transition duration-300"
      >
        Follow WhatsApp Channel
      </Link>
    </div>
  );
}

export default WhatsAppChannel;

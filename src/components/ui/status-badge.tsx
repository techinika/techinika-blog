import { EventStatus } from "@/types/event";

export const StatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  const baseClasses = "text-xs font-semibold px-3 py-1 rounded-full";
  let colorClasses = "";

  if (status === "Featured" || status === "Upcoming") {
    colorClasses = "bg-green-100 text-green-700 border border-green-300";
  }
  if (status === "Happening") {
    colorClasses =
      "bg-green-100 text-green-700 border border-green-300 animate-pulse";
  } else if (status === "Past") {
    colorClasses =
      "bg-primary text-gray-500 border border-gray-300 animate-pulse";
  }

  return <span className={`${baseClasses} ${colorClasses}`}>{status}</span>;
};

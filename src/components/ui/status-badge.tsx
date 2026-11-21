import { EventStatus } from "@/types/event";

export const StatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
  let colorClasses = "text-slate-600";

  if (status === "Featured") {
    colorClasses = "text-blue-600";
  } else if (status === "Upcoming") {
    colorClasses = "text-emerald-700";
  } else if (status === "Happening") {
    colorClasses = "text-emerald-700";
  } else if (status === "Past") {
    colorClasses = "text-slate-500";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${colorClasses}`}
    >
      {status === "Happening" && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
      )}
      {status}
    </span>
  );
};

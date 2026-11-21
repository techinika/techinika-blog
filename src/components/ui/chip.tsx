import { Link2, X } from "lucide-react";

export const PortfolioChip: React.FC<{
  link: string;
  onRemove: (link: string) => void;
}> = ({ link, onRemove }) => {
  const displayLabel = link.replace(/(^\w+:|^)\/\//, "").split("/")[0] || link;

  return (
    <div className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-medium px-2.5 py-1 rounded-lg mr-2 mb-2">
      <Link2 className="w-3.5 h-3.5 text-primary shrink-0" />
      <span className="truncate max-w-[180px]">{displayLabel}</span>
      <button
        type="button"
        aria-label={`Remove ${link}`}
        onClick={() => onRemove(link)}
        className="text-slate-500 hover:text-red-600 transition-colors p-0.5"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

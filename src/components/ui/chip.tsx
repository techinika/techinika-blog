import { Link, X } from "lucide-react";

export const PortfolioChip: React.FC<{
  link: string;
  onRemove: (link: string) => void;
}> = ({ link, onRemove }) => (
  <div className="flex items-center bg-blue-100 text-primary text-sm font-medium px-3 py-1 rounded-full mr-2 mb-2">
    <Link className="w-3 h-3 mr-1" />
    <span className="truncate max-w-[150px]">
      {link.replace(/(^\w+:|^)\/\//, "").split("/")[0]}
    </span>
    <button
      type="button"
      onClick={() => onRemove(link)}
      className="ml-2 text-primary transition"
    >
      <X className="w-4 h-4" />
    </button>
  </div>
);

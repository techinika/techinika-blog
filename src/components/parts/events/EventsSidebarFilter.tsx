import { EVENT_TYPES, EventTypeFilter } from "@/types/event";
import { Search, X } from "lucide-react";

export const FilterSidebar: React.FC<{
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedType: EventTypeFilter;
  setSelectedType: (type: EventTypeFilter) => void;
  showPast: boolean;
  setShowPast: (show: boolean) => void;
  onShowPastChange?: (show: boolean) => void;
  loadingPast?: boolean;
}> = ({
  searchTerm,
  setSearchTerm,
  selectedType,
  setSelectedType,
  showPast,
  setShowPast,
  onShowPastChange,
  loadingPast = false,
}) => {
  return (
    <div className="lg:sticky lg:top-8 space-y-6">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <label htmlFor="event-search" className="sr-only">
          Search events
        </label>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="event-search"
            type="text"
            placeholder="Search events or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-2.5 pl-10 pr-9 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-3">
          Filter by Format
        </h3>
        <div className="space-y-1">
          {EVENT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-left ${
                selectedType === type
                  ? "bg-slate-950 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-3">
          Archive
        </h3>
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-sm font-medium text-slate-700">
            {loadingPast
              ? "Loading past events..."
              : showPast
                ? "Showing Past Events"
                : "Show Past Events"}
          </span>
          <div className="relative shrink-0">
            <input
              type="checkbox"
              className="sr-only"
              checked={showPast}
              disabled={loadingPast}
              onChange={(e) =>
                onShowPastChange
                  ? onShowPastChange(e.target.checked)
                  : setShowPast(e.target.checked)
              }
              aria-label="Toggle past events"
            />
            <div
              className={`w-10 h-6 rounded-full transition-colors ${
                showPast ? "bg-primary" : "bg-slate-200"
              }`}
            />
            <div
              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-xs transition-transform ${
                showPast ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </div>
        </label>
      </div>
    </div>
  );
};

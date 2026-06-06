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
}> = ({
  searchTerm,
  setSearchTerm,
  selectedType,
  setSelectedType,
  showPast,
  setShowPast,
  onShowPastChange,
}) => {
  const primaryColor = "bg-primary";

  const typeButtonClass = (type: EventTypeFilter) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition duration-200 w-full text-left 
        ${
          selectedType === type
            ? `${primaryColor} text-white shadow-md`
            : "bg-white text-gray-700 hover:bg-gray-50"
        }`;

  return (
    <div className="lg:sticky lg:top-8 space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search event title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full py-3 pl-11 pr-4 border border-gray-300 rounded-xl focus:border-primary focus:ring-primary transition duration-150`}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Filter by Type</h3>
        <div className="space-y-2">
          {EVENT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={typeButtonClass(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Show Past Events</h3>
        <label className="flex items-center cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only"
              checked={showPast}
              onChange={(e) => onShowPastChange ? onShowPastChange(e.target.checked) : setShowPast(e.target.checked)}
              aria-label="Toggle past events"
            />
            <div
              className={`toggle__line w-10 h-6 rounded-full shadow-inner transition duration-200 ease-in-out ${
                showPast ? primaryColor : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`toggle__dot absolute w-4 h-4 bg-white rounded-full shadow inset-y-0 left-0 transition duration-200 ease-in-out m-1 ${
                showPast ? "translate-x-4 bg-white" : "translate-x-0"
              }`}
            ></div>
          </div>
          <span className="ml-3 text-sm font-medium text-gray-700">
            {showPast ? "Showing Past Events" : "Hiding Past Events"}
          </span>
        </label>
      </div>
    </div>
  );
};

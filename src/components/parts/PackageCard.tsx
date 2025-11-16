import { Check } from "lucide-react";
import { PackageItem } from "../pages/AboutPage";

export const PackageCard: React.FC<{
  pkg: PackageItem;
  isSelected: boolean;
  onSelect: () => void;
  groupColor: string;
}> = ({ pkg, isSelected, onSelect, groupColor }) => (
  <div
    className={`bg-white rounded-xl shadow-lg p-6 flex flex-col transition duration-300 transform border-2 ${
      isSelected
        ? "border-blue-600 ring-4 ring-blue-100"
        : "border-gray-100 hover:shadow-xl hover:border-blue-400"
    }`}
  >
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-xl font-bold text-gray-900">{pkg.title}</h3>
      {isSelected && <Check className="w-6 h-6 text-blue-600" />}
    </div>

    <p className={`text-3xl font-extrabold mb-4 ${groupColor}`}>{pkg.price}</p>

    <p className="text-gray-600 text-sm mb-4 flex-grow">{pkg.description}</p>

    <ul className="space-y-2 text-sm mb-6 flex-grow">
      {pkg.features.slice(0, 4).map((feature, index) => (
        <li key={index} className="flex items-start text-gray-700">
          <Check className="w-4 h-4 mr-2 flex-shrink-0 text-blue-500 mt-0.5" />
          <span>{feature}</span>
        </li>
      ))}
      {pkg.features.length > 4 && (
        <li className="text-xs text-gray-500 italic mt-1">
          + more details available
        </li>
      )}
    </ul>

    <button
      onClick={onSelect}
      className={`mt-auto w-full py-2.5 rounded-full font-semibold transition duration-300 ${
        isSelected
          ? "bg-blue-600 text-white shadow-md"
          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
      }`}
    >
      {isSelected ? "Selected" : "Select Package"}
    </button>
  </div>
);

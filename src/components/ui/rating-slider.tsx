"use client";

import { Input } from "./input";
import { StarRating } from "./star-rating";

export const RatingSlider = ({
  criterion,
  value,
}: {
  criterion: string;
  value: number;
}) => (
  <div className="mb-4">
    <label className="text-sm font-medium block mb-2">
      {criterion}: <span className="font-bold text-primary">{value} / 5</span>
    </label>
    <Input
      type="range"
      min="1"
      max="5"
      step="0.5"
      value={value}
      disabled={true}
      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg focus:outline-none focus:ring-2 focus:ring-primary"
    />
  </div>
);

export const RatingSlider2 = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) => (
  <div className="mb-6 bg-gray-50 p-4 rounded-xl shadow-inner">
    <div className="flex justify-between items-center mb-2">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      <StarRating rating={value} />
    </div>
    <input
      type="range"
      min="1"
      max="5"
      step="1"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer range-lg transition-all duration-200"
      style={
        {
          "--tw-ring-color": "#4F46E5", // Custom style for better range look
          "--tw-shadow-color": "#4F46E5",
          "--tw-shadow": "0 0 0 3px var(--tw-shadow-color)",
        } as React.CSSProperties & Record<string, string>
      }
    />
  </div>
);

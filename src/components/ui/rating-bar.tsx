export const RatingBar: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="flex items-center space-x-4">
    <span className="w-28 text-sm font-medium text-gray-700">{label}</span>
    <div className="flex-grow bg-gray-200 rounded-full h-2.5">
      <div
        className="bg-blue-600 h-2.5 rounded-full shadow-sm"
        style={{ width: `${(value / 5) * 100}%` }}
      ></div>
    </div>
    <span className="text-sm font-semibold text-gray-800 w-8 text-right">
      {value.toFixed(1)}
    </span>
  </div>
);

import { Star } from "lucide-react";

export const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.25 && rating % 1 < 0.75;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center space-x-0.5">
      {Array(fullStars)
        .fill(0)
        .map((_, i) => (
          <Star
            key={`f-${i}`}
            className="w-4 h-4 fill-yellow-500 text-yellow-500"
          />
        ))}
      {hasHalfStar && (
        <Star
          key="h"
          className="w-4 h-4 fill-yellow-300 text-yellow-500 opacity-50"
        />
      )}
      {Array(emptyStars)
        .fill(0)
        .map((_, i) => (
          <Star key={`e-${i}`} className="w-4 h-4 text-gray-300" />
        ))}
    </div>
  );
};

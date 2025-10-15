export const StarRating = ({ rating }: { rating: number }) => {
  const fullStars = Math.floor(rating);
  const stars = Array(5)
    .fill(null)
    .map((_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${
          i < fullStars ? "text-yellow-400" : "text-gray-300"
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.817 2.042a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.817-2.042a1 1 0 00-1.175 0l-2.817 2.042c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 000-.364-1.118L2.004 8.72c-.784-.57-.381-1.81.588-1.81h3.461a1 1 000.95-.69l1.07-3.292z" />
      </svg>
    ));
  return (
    <div className="flex items-center space-x-1">
      {stars}
      <span className="ml-2 text-sm font-semibold text-gray-700">
        ({rating})
      </span>
    </div>
  );
};

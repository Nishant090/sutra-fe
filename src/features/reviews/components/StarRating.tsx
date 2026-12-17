import { Star } from "lucide-react";

interface StarRatingProps {
  value: number; // 0 to 5, decimals allowed (4.3 fills 4.3 stars)
  size?: number;
  className?: string;
}

// Shows stars. A gray row sits underneath, and a gold row on top is
// cut off at the right width, so 4.5 shows four and a half stars.
export default function StarRating({
  value,
  size = 16,
  className = "",
}: StarRatingProps) {
  const percent = Math.max(0, Math.min(100, (value / 5) * 100));

  return (
    <span
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
      className={`relative inline-flex ${className}`}
    >
      <span className="flex text-border" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <Star
            key={index}
            size={size}
            fill="currentColor"
            strokeWidth={0}
            className="shrink-0"
          />
        ))}
      </span>

      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden text-amber-500"
        style={{ width: `${percent}%` }}
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4].map((index) => (
          <Star
            key={index}
            size={size}
            fill="currentColor"
            strokeWidth={0}
            className="shrink-0"
          />
        ))}
      </span>
    </span>
  );
}
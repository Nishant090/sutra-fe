import { useState } from "react";
import { Star } from "lucide-react";

interface StarInputProps {
  value: number; // 0 = nothing chosen yet
  onChange: (value: number) => void;
  disabled?: boolean;
}

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Five stars the customer can click to choose a rating
export default function StarInput({
  value,
  onChange,
  disabled = false,
}: StarInputProps) {
  // Stars light up while hovering, before the click
  const [hovered, setHovered] = useState(0);

  const shown = hovered || value;

  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Your rating"
        className="flex"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            className="rounded p-0.5 text-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed"
          >
            <Star
              size={28}
              fill="currentColor"
              strokeWidth={0}
              className={star <= shown ? "text-amber-500" : "text-border"}
            />
          </button>
        ))}
      </div>

      <span className="text-sm text-text-secondary">
        {LABELS[shown] || "Choose a rating"}
      </span>
    </div>
  );
}
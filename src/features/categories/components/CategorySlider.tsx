import { useRef } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { PATHS } from "../../../routes/paths";
import type { Category } from "../types/category.type";

interface CategorySliderProps {
  categories: Category[];
}

export default function CategorySlider({ categories }: CategorySliderProps) {
  // We keep a reference to the scrolling row so the arrows can move it
  const rowRef = useRef<HTMLDivElement>(null);

  function scroll(direction: "left" | "right") {
    const row = rowRef.current;
    if (!row) return;

    // Move by about 80% of the visible width
    const amount = row.clientWidth * 0.8;

    row.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative">
      {/* Scrolling row. "snap" makes cards settle neatly in place. */}
      <div
        ref={rowRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category) => (
          <Link
            key={category._id}
            to={PATHS.category(category._id)}
            className="group w-40 shrink-0 snap-start sm:w-48"
          >
            <div className="aspect-square overflow-hidden rounded-xl border border-border bg-primary-light">
              {category.imageUrl ? (
                <img
                  src={category.imageUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                // No image uploaded: show the first letter instead
                <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-primary">
                  {category.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <p className="mt-3 truncate text-sm font-medium text-text-primary group-hover:text-primary">
              {category.name}
            </p>
          </Link>
        ))}
      </div>

      {/* Arrows (hidden on small screens, where people swipe instead) */}
      {categories.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll categories left"
            className="absolute -left-3 top-1/3 hidden size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-sm hover:bg-background md:flex"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll categories right"
            className="absolute -right-3 top-1/3 hidden size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-sm hover:bg-background md:flex"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}

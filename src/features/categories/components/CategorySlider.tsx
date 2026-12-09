import { useRef } from "react";
import { Link } from "react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

import { PATHS } from "../../../routes/paths";
import type { Category } from "../types/category.type";

interface CategorySliderProps {
  categories: Category[];
}

export default function CategorySlider({ categories }: CategorySliderProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  function scroll(direction: "left" | "right") {
    const row = rowRef.current;
    if (!row) return;

    const amount = row.clientWidth * 0.8;

    row.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative">
      <div
        ref={rowRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category) => (
          <Link
            key={category._id}
            to={PATHS.category(category._id)}
            className="group relative w-44 shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-stone-900/10 sm:w-56"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-primary-light">
              {category.imageUrl ? (
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-light via-stone-100 to-amber-50 font-display text-5xl font-semibold text-primary/70">
                  {category.name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Subtle bottom gradient for editorial overlay caption */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold leading-tight">
                    {category.name}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-white/80">
                    Explore
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-all duration-300 group-hover:bg-white group-hover:text-primary"
                >
                  <ArrowUpRight size={15} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {categories.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll categories left"
            className="absolute -left-3 top-1/2 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-md transition-colors hover:bg-primary hover:text-white md:flex"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll categories right"
            className="absolute -right-3 top-1/2 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-text-primary shadow-md transition-colors hover:bg-primary hover:text-white md:flex"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}

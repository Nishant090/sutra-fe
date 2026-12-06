import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import ButtonLink from "../../../components/ui/ButtonLink";
import type { HeroSlide } from "../types";

interface HeroSliderProps {
  slides: HeroSlide[];
}

const AUTO_PLAY_MS = 6000;

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = slides.length;

  // Go to the next / previous slide (wraps around at the ends)
  function goNext() {
    setCurrent((index) => (index + 1) % total);
  }

  function goPrev() {
    setCurrent((index) => (index - 1 + total) % total);
  }

  // Auto-play: change slide every few seconds.
  // Skipped when the visitor is hovering, there is only one slide,
  // or their device asks for reduced motion.
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (paused || total < 2 || reduceMotion) return;

    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % total);
    }, AUTO_PLAY_MS);

    // Stop the timer when something changes or the page closes
    return () => window.clearInterval(timer);
  }, [paused, total, current]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden"
    >
      {/* All slides sit side by side; we slide the strip left/right */}
      <div
        className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}`}
            aria-hidden={index !== current}
            className={`w-full shrink-0 text-white ${slide.background}`}
          >
            <div className="mx-auto grid min-h-[22rem] max-w-7xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:px-6 lg:min-h-[28rem] lg:px-10">
              <div className="max-w-lg">
                <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  {slide.title}
                </h1>

                <p className="mt-4 text-base text-white/80">
                  {slide.subtitle}
                </p>

                <ButtonLink
                  to={slide.ctaTo}
                  variant="light"
                  size="lg"
                  tabIndex={index === current ? 0 : -1}
                  className="mt-8"
                >
                  {slide.ctaLabel}
                </ButtonLink>
              </div>

              {slide.imageUrl && (
                <div className="hidden justify-center md:flex">
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    className="h-64 w-64 rounded-2xl object-cover shadow-lg lg:h-80 lg:w-80"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Arrows and dots only make sense with 2+ slides */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/30 sm:block"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/30 sm:block"
          >
            <ChevronRight size={22} />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === current}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  index === current ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

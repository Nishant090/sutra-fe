import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

import ButtonLink from "../../../components/ui/ButtonLink";
import type { HeroSlide } from "../types";

interface HeroSliderProps {
  slides: HeroSlide[];
}

const AUTO_PLAY_MS = 6500;

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = slides.length;
  const activeIndex = total > 0 ? Math.min(current, total - 1) : 0;

  function goNext() {
    setCurrent((index) => (index + 1) % total);
  }

  function goPrev() {
    setCurrent((index) => (index - 1 + total) % total);
  }

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (paused || total < 2 || reduceMotion) return;

    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % total);
    }, AUTO_PLAY_MS);

    return () => window.clearInterval(timer);
  }, [paused, total, activeIndex]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden bg-primary"
    >
      {/* Subtle decorative radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.08),transparent_55%)]"
      />

      {/* Slide track */}
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const hasCollage =
            !slide.imageUrl &&
            slide.collageImages &&
            slide.collageImages.length > 0;

          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}`}
              aria-hidden={!isActive}
              className={`relative w-full shrink-0 text-white ${slide.background}`}
            >
              <div className="mx-auto grid min-h-[28rem] max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-12 md:px-6 lg:min-h-[34rem] lg:px-8 lg:py-16">
                {/* Editorial copy */}
                <div className="relative z-20 md:col-span-7 lg:col-span-6">
                  {slide.eyebrow && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-primary-light backdrop-blur-xs">
                      <Sparkles size={12} className="text-amber-200" />
                      {slide.eyebrow}
                    </span>
                  )}

                  <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                    {slide.title}
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                    {slide.subtitle}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <ButtonLink
                      to={slide.ctaTo}
                      variant="light"
                      size="lg"
                      tabIndex={isActive ? 0 : -1}
                      className="group/cta rounded-full px-7"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight
                        size={16}
                        className="ml-1 transition-transform duration-300 group-hover/cta:translate-x-1"
                      />
                    </ButtonLink>

                    {slide.secondaryCtaLabel && slide.secondaryCtaTo && (
                      <ButtonLink
                        to={slide.secondaryCtaTo}
                        variant="ghost"
                        size="lg"
                        tabIndex={isActive ? 0 : -1}
                        className="rounded-full border border-white/25 text-white hover:bg-white/10 hover:text-white"
                      >
                        {slide.secondaryCtaLabel}
                      </ButtonLink>
                    )}
                  </div>
                </div>

                {/* Right visual stage */}
                <div className="relative z-20 hidden md:col-span-5 md:flex md:justify-end lg:col-span-6">
                  {slide.imageUrl ? (
                    <div className="relative">
                      <div className="h-80 w-64 overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl lg:h-[24rem] lg:w-[19rem]">
                        <img
                          src={slide.imageUrl}
                          alt={slide.title}
                          className={`h-full w-full object-cover transition-transform duration-[4000ms] ease-out ${
                            isActive ? "scale-105" : "scale-100"
                          }`}
                        />
                      </div>

                      {slide.priceTag && (
                        <div className="animate-float-slow motion-reduce:animate-none absolute -bottom-4 -left-6 rounded-2xl border border-white/20 bg-surface/95 px-4 py-3 text-text-primary shadow-xl backdrop-blur-md">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
                            Featured Piece
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-primary">
                            {slide.priceTag}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : hasCollage ? (
                    <div className="relative flex items-center gap-4">
                      <div className="h-72 w-52 -rotate-2 overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl transition-transform duration-700 hover:rotate-0 lg:h-80 lg:w-60">
                        <img
                          src={slide.collageImages![0]}
                          alt="Curated seasonal piece"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {slide.collageImages![1] && (
                        <div className="mt-10 h-64 w-48 rotate-2 overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl transition-transform duration-700 hover:rotate-0 lg:h-72 lg:w-52">
                          <img
                            src={slide.collageImages![1]}
                            alt="Latest arrival"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Typographic atelier emblem when no product photos exist yet */
                    <div className="flex h-72 w-64 flex-col justify-between rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-xs lg:h-80 lg:w-72">
                      <span className="text-xs uppercase tracking-[0.22em] text-white/60">
                        Atelier Sutra
                      </span>
                      <div>
                        <p className="font-display text-3xl italic text-white/90">
                          “Thread by thread, made to endure.”
                        </p>
                        <p className="mt-3 text-xs text-white/60">
                          Curated Essentials · 2026
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 z-30 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-primary sm:flex"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 z-30 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-primary sm:flex"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === activeIndex}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? "w-8 bg-white"
                    : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

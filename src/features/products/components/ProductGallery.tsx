import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Package, X } from "lucide-react";

import type { ProductImage } from "../types/product.type";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  quantity: number;
}

export default function ProductGallery({
  images,
  productName,
  quantity,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = images.length;
  // Clamp index in case the product prop changed
  const activeIndex = total > 0 ? Math.min(selectedIndex, total - 1) : 0;
  const activeImage = images[activeIndex]?.imageUrl;

  const outOfStock = quantity === 0;
  const lowStock = quantity > 0 && quantity <= 5;

  function showPrev() {
    if (total < 2) return;
    setSelectedIndex((prev) => (prev - 1 + total) % total);
  }

  function showNext() {
    if (total < 2) return;
    setSelectedIndex((prev) => (prev + 1) % total);
  }

  // Keyboard navigation while lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft" && total > 1) {
        setSelectedIndex((prev) => (prev - 1 + total) % total);
      } else if (event.key === "ArrowRight" && total > 1) {
        setSelectedIndex((prev) => (prev + 1) % total);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, total]);

  return (
    <div className="space-y-3">
      {/* Main image frame */}
      <div className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface">
        {activeImage ? (
          <>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Zoom ${productName} image`}
              className="block h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <img
                src={activeImage}
                alt={`${productName}${total > 1 ? ` - view ${activeIndex + 1}` : ""}`}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] ${
                  outOfStock ? "opacity-80" : ""
                }`}
              />
            </button>

            {/* Zoom hint button */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-size image"
              className="absolute right-3 top-3 flex size-9 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-surface/90 text-text-primary shadow-sm backdrop-blur-xs transition-all hover:bg-surface sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Maximize2 size={16} />
            </button>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-50 text-text-secondary">
            <Package size={44} strokeWidth={1.5} />
            <p className="text-sm font-medium">No product images available</p>
          </div>
        )}

        {/* Stock overlay badge */}
        {outOfStock ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            Out of stock
          </span>
        ) : lowStock ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-amber-200 bg-amber-50/95 px-3 py-1 text-xs font-semibold text-warning backdrop-blur-xs">
            Only {quantity} left
          </span>
        ) : null}

        {/* Prev / Next arrows + counter */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-surface/90 text-text-primary shadow-sm backdrop-blur-xs transition-all hover:bg-surface"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-surface/90 text-text-primary shadow-sm backdrop-blur-xs transition-all hover:bg-surface"
            >
              <ChevronRight size={18} />
            </button>

            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
              {activeIndex + 1} / {total}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {total > 1 && (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:thin]"
          role="list"
          aria-label="Product image thumbnails"
        >
          {images.map((image, index) => {
            const isSelected = index === activeIndex;

            return (
              <button
                key={image.imagePublicId || `${image.imageUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${total}`}
                aria-pressed={isSelected}
                className={[
                  "relative size-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-surface transition-all sm:size-20",
                  isSelected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border opacity-75 hover:border-slate-300 hover:opacity-100",
                ].join(" ")}
              >
                <img
                  src={image.imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox modal */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute right-4 top-4 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X size={20} />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="absolute right-4 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div
            className="relative max-h-[85vh] max-w-4xl"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeImage}
              alt={`${productName} full preview`}
              className="max-h-[85vh] w-auto rounded-xl object-contain shadow-2xl"
            />

            {total > 1 && (
              <p className="mt-3 text-center text-xs font-medium text-white/80">
                Image {activeIndex + 1} of {total}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

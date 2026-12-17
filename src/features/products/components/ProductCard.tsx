import { Link } from "react-router";
import { ArrowUpRight, Package } from "lucide-react";

import { PATHS } from "../../../routes/paths";
import { formatPrice } from "../../../lib/format";
import StarRating from "../../reviews/components/StarRating";
import { getProductMinPrice, getProductStock, type Product } from "../types/product.type";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0]?.imageUrl;
  const secondaryImage = product.images[1]?.imageUrl;
  const stock = getProductStock(product);
  const minPrice = getProductMinPrice(product);
  const outOfStock = stock === 0;
  const lowStock = stock > 0 && stock <= 5;

  // categoryId is an object when the backend populated it, otherwise just an id
  const categoryName =
    typeof product.categoryId === "string" ? "" : product.categoryId?.name;

  return (
    <Link
      to={PATHS.product(product._id)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      {/* Image stage */}
      <div className="relative aspect-[4/5] overflow-hidden bg-primary-light/60">
        {primaryImage ? (
          <>
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              className={[
                "h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-105",
                outOfStock ? "opacity-75 grayscale-[25%]" : "",
                secondaryImage ? "group-hover:opacity-0" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            />

            {secondaryImage && (
              <img
                src={secondaryImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={[
                  "absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-100",
                  outOfStock ? "grayscale-[25%]" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-text-secondary/70">
            <Package size={28} strokeWidth={1.5} />
            <span className="text-xs font-medium">No image</span>
          </div>
        )}

        {/* Availability badge */}
        {outOfStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
            Out of stock
          </span>
        ) : lowStock ? (
          <span className="absolute left-3 top-3 rounded-full border border-amber-200/80 bg-amber-50/95 px-2.5 py-1 text-[11px] font-semibold text-warning backdrop-blur-xs">
            Only {stock} left
          </span>
        ) : null}

        {/* Photo count pill when product has multiple images */}
        {product.images.length > 1 && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
            {product.images.length} photos
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4">
        {(categoryName || product.brand) && (
          <div className="flex items-center justify-between gap-2 text-xs text-text-secondary">
            <span className="truncate font-medium">
              {categoryName || product.brand}
            </span>
            {categoryName && product.brand && (
              <span className="shrink-0 truncate text-[11px] text-text-secondary/80">
                {product.brand}
              </span>
            )}
          </div>
        )}

        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-text-primary transition-colors group-hover:text-primary sm:text-[15px]">
          {product.name}
        </h3>

        {(product.ratingCount ?? 0) > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-text-secondary">
            <StarRating value={product.ratingAverage ?? 0} size={13} />
            <span>
              {(product.ratingAverage ?? 0).toFixed(1)} ({product.ratingCount})
            </span>
          </div>
        )}

        {/* Price & subtle view trigger */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3">
          <div className="min-w-0">
            <p className="text-base font-bold tracking-tight text-primary">
              {product.variants.length > 1 ? `From ${formatPrice(minPrice)}` : formatPrice(minPrice)}
            </p>
            <p
              className={`mt-0.5 text-[11px] font-medium ${
                outOfStock ? "text-text-secondary" : "text-success"
              }`}
            >
              {outOfStock ? "Unavailable" : "In stock"}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-white"
          >
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
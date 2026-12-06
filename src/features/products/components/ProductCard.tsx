import { Link } from "react-router";

import { PATHS } from "../../../routes/paths";
import { formatPrice } from "../../../lib/format";
import type { Product } from "../types/product.type";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0]?.imageUrl;
  const outOfStock = product.quantity === 0;

  // categoryId is an object when the backend populated it, otherwise just an id
  const categoryName =
    typeof product.categoryId === "string" ? "" : product.categoryId?.name;

  return (
    <Link
      to={PATHS.product(product._id)}
      className="group block overflow-hidden rounded-xl border border-border bg-surface transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-background">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-text-secondary">
            No image
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-text-primary px-2.5 py-1 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="p-4">
        {categoryName && (
          <p className="truncate text-xs text-text-secondary">{categoryName}</p>
        )}

        <h3 className="mt-1 truncate text-sm font-medium text-text-primary">
          {product.name}
        </h3>

        <p className="mt-2 text-base font-semibold text-primary">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}

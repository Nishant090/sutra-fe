import type { Product } from "../types/product.type";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: Product[];
}

// Responsive grid: 2 columns on phones, up to 4 on large screens
export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}

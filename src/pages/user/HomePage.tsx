import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, RefreshCw } from "lucide-react";

import Button from "../../components/ui/Button";
import SectionHeading from "../../components/ui/SectionHeading";

import HeroSlider from "../../features/home/components/HeroSlider";
import { buildHeroSlides } from "../../features/home/utils";

import CategorySlider from "../../features/categories/components/CategorySlider";
import ProductGrid from "../../features/products/components/ProductGrid";

import { getCategories } from "../../features/categories/api/category.api";
import { getProducts } from "../../features/products/api/product.api";

import type { Category } from "../../features/categories/types/category.type";
import type { Product } from "../../features/products/types/product.type";

import { PATHS } from "../../routes/paths";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories and newest products at the same time
  async function loadHomeData() {
    try {
      setLoading(true);
      setError("");

      const [categoryList, productList] = await Promise.all([
        getCategories(),
        getProducts({ status: "active", sort: "newest", limit: 8 }),
      ]);

      setCategories(categoryList);
      setProducts(productList);
    } catch (error) {
      console.error("Failed to load home page:", error);
      setError("Unable to load the store. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  // Slides are rebuilt only when the products change
  const slides = useMemo(() => buildHeroSlides(products), [products]);

  return (
    <>
      <HeroSlider slides={slides} />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 lg:px-6 lg:py-14">
        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-xl border border-danger/20 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-center gap-2 text-sm text-danger">
              <AlertTriangle size={16} />
              {error}
            </p>

            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw size={14} />}
              onClick={loadHomeData}
            >
              Try again
            </Button>
          </div>
        )}

        {/* Categories */}
        {(loading || categories.length > 0) && (
          <section>
            <SectionHeading
              title="Shop by category"
              description="Find what you're looking for faster."
            />

            {loading ? (
              <CategorySkeleton />
            ) : (
              <CategorySlider categories={categories} />
            )}
          </section>
        )}

        {/* New products */}
        <section>
          <SectionHeading
            title="New arrivals"
            description="The latest products in our store."
            action={
              !loading &&
              products.length > 0 && (
                <Link
                  to={PATHS.products}
                  className="shrink-0 text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              )
            }
          />

          {loading ? (
            <ProductSkeleton />
          ) : products.length > 0 ? (
            <ProductGrid products={products} />
          ) : (
            !error && (
              <p className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-text-secondary">
                No products yet. Check back soon.
              </p>
            )
          )}
        </section>
      </div>
    </>
  );
}

// Grey placeholder boxes shown while data loads
function CategorySkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="w-40 shrink-0 sm:w-48">
          <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-3 h-4 w-24 animate-pulse rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="aspect-square animate-pulse bg-slate-200" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-20 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

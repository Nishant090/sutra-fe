import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  AlertTriangle,
  ChevronRight,
  PackageSearch,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ProductGrid from "../../features/products/components/ProductGrid";
import { getProducts } from "../../features/products/api/product.api";
import { getCategories } from "../../features/categories/api/category.api";
import { getProductMinPrice, getProductStock, type Product } from "../../features/products/types/product.type";
import type { Category } from "../../features/categories/types/category.type";
import { PATHS } from "../../routes/paths";

type SortOption = "newest" | "rating" | "price_asc" | "price_desc" | "name_asc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest arrivals",
  rating: "Top rated",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
  name_asc: "Name: A to Z",
};

export default function ProductsCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const searchQuery = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") ?? "";
  const sortParam = (searchParams.get("sort") as SortOption) ?? "newest";
  const sort: SortOption = sortParam in SORT_LABELS ? sortParam : "newest";
  const inStockOnly = searchParams.get("inStock") === "1";

  useEffect(() => {
    let ignore = false;

    async function loadCatalog() {
      try {
        const [productList, categoryList] = await Promise.all([
          getProducts({ status: "active", sort: "newest" }),
          getCategories(),
        ]);

        if (ignore) return;

        setProducts(productList);
        setCategories(categoryList);
      } catch (err) {
        if (ignore) return;
        console.error("Failed to load products catalog:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCatalog();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  }

  function clearAllFilters() {
    setSearchParams({}, { replace: true });
  }

  function handleRetry() {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const categoryId =
        typeof product.categoryId === "string"
          ? product.categoryId
          : product.categoryId?._id ?? "";

      const categoryName =
        typeof product.categoryId === "string"
          ? ""
          : product.categoryId?.name ?? "";

      if (selectedCategory && categoryId !== selectedCategory) {
        return false;
      }

      if (inStockOnly && getProductStock(product) === 0) {
        return false;
      }

      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        categoryName.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered];

    if (sort === "rating") {
      sorted.sort(
        (a, b) =>
          (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) ||
          (b.ratingCount ?? 0) - (a.ratingCount ?? 0),
      );
    } else if (sort === "price_asc") {
      sorted.sort((a, b) => getProductMinPrice(a) - getProductMinPrice(b));
    } else if (sort === "price_desc") {
      sorted.sort((a, b) => getProductMinPrice(b) - getProductMinPrice(a));
    } else if (sort === "name_asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    return sorted;
  }, [products, searchQuery, selectedCategory, sort, inStockOnly]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCategory || inStockOnly || sort !== "newest",
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex items-center gap-1.5 text-xs text-text-secondary sm:text-sm"
      >
        <Link to={PATHS.home} className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight size={14} className="shrink-0 text-slate-400" />
        <span className="font-medium text-text-primary">Products</span>
      </nav>

      {/* Page heading */}
      <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            All products
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Explore our complete catalog of curated products.
          </p>
        </div>

        {!loading && !error && (
          <p className="text-sm font-medium text-text-secondary">
            Showing{" "}
            <span className="font-semibold text-text-primary">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        )}
      </div>

      {/* Filter & search controls */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search box */}
          <div className="relative w-full md:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => updateParam("q", event.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-9 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => updateParam("q", "")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-text-secondary hover:bg-slate-100 hover:text-text-primary"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right controls: In-stock toggle + Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => updateParam("inStock", inStockOnly ? "" : "1")}
              aria-pressed={inStockOnly}
              className={[
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors",
                inStockOnly
                  ? "border-primary bg-primary-light text-primary"
                  : "border-border bg-surface text-text-secondary hover:border-slate-300 hover:text-text-primary",
              ].join(" ")}
            >
              <span
                className={`size-2 rounded-full ${
                  inStockOnly ? "bg-primary" : "bg-slate-300"
                }`}
              />
              In stock only
            </button>

            <div className="relative flex items-center">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3 text-text-secondary"
              />
              <select
                value={sort}
                onChange={(event) =>
                  updateParam(
                    "sort",
                    event.target.value === "newest" ? "" : event.target.value,
                  )
                }
                aria-label="Sort products"
                className="h-10 cursor-pointer rounded-xl border border-border bg-surface pl-9 pr-8 text-sm font-medium text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              >
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                leftIcon={<X size={14} />}
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Category pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => updateParam("category", "")}
              aria-pressed={!selectedCategory}
              className={[
                "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                !selectedCategory
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-text-secondary hover:border-slate-300 hover:text-text-primary",
              ].join(" ")}
            >
              All
            </button>

            {categories.map((category) => {
              const active = selectedCategory === category._id;
              return (
                <button
                  key={category._id}
                  type="button"
                  onClick={() =>
                    updateParam("category", active ? "" : category._id)
                  }
                  aria-pressed={active}
                  className={[
                    "shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-text-secondary hover:border-slate-300 hover:text-text-primary",
                  ].join(" ")}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-danger/20 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-danger">
            <AlertTriangle size={16} />
            {error}
          </p>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            onClick={handleRetry}
          >
            Try again
          </Button>
        </div>
      )}

      {/* Content */}
      <div className="mt-8">
        {loading ? (
          <ProductsGridSkeleton />
        ) : filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : !error ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-4 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <PackageSearch size={24} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-text-primary">
              {hasActiveFilters
                ? "No matching products"
                : "No products available yet"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              {hasActiveFilters
                ? "Try adjusting your search query, category filter, or stock filter."
                : "Check back soon as we add new arrivals to the store."}
            </p>
            {hasActiveFilters && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-5"
                onClick={clearAllFilters}
              >
                Clear all filters
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ProductsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <div className="aspect-4/5 animate-pulse bg-stone-200" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-stone-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200" />
            <div className="h-5 w-20 animate-pulse rounded bg-stone-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
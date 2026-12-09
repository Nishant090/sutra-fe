import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { getCategories } from "../../features/categories/api/category.api";
import { getProducts } from "../../features/products/api/product.api";
import type { Category } from "../../features/categories/types/category.type";
import { PATHS } from "../../routes/paths";

export default function CategoriesCatalogPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [productCounts, setProductCounts] = useState<Record<string, number>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const [categoryList, productList] = await Promise.all([
          getCategories(),
          getProducts({ status: "active" }),
        ]);

        if (ignore) return;

        const counts: Record<string, number> = {};
        for (const product of productList) {
          const catId =
            typeof product.categoryId === "string"
              ? product.categoryId
              : product.categoryId?._id;
          if (catId) {
            counts[catId] = (counts[catId] ?? 0) + 1;
          }
        }

        setCategories(categoryList);
        setProductCounts(counts);
      } catch (err) {
        if (ignore) return;
        console.error("Failed to load categories:", err);
        setError("Unable to load categories. Please try again.");
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query),
    );
  }, [categories, search]);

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
        <span className="font-medium text-text-primary">Categories</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            Shop by category
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Pick a collection to explore products tailored to what you need.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Find a category..."
            aria-label="Search categories"
            className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-9 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-text-secondary hover:bg-slate-100 hover:text-text-primary"
            >
              <X size={14} />
            </button>
          )}
        </div>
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

      {/* Categories Grid */}
      <div className="mt-8">
        {loading ? (
          <CategoriesSkeleton />
        ) : filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category) => {
              const count = productCounts[category._id] ?? 0;

              return (
                <Link
                  key={category._id}
                  to={PATHS.category(category._id)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-primary-light">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-light via-slate-100 to-teal-50 text-5xl font-bold text-primary/70">
                        {category.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-text-primary shadow-xs backdrop-blur-xs">
                      {count} {count === 1 ? "product" : "products"}
                    </span>
                  </div>

                  <div className="flex flex-1 items-center justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-text-primary transition-colors group-hover:text-primary">
                        {category.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
                        {category.description?.trim() ||
                          `Browse all items in ${category.name}.`}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-white"
                    >
                      <ArrowUpRight size={17} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : !error ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-4 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <FolderOpen size={24} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-text-primary">
              {search ? "No matching categories" : "No categories yet"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              {search
                ? "Try a different keyword or view all products instead."
                : "Categories will appear here once added to the store."}
            </p>
            <div className="mt-5 flex gap-3">
              {search && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSearch("")}
                >
                  Clear search
                </Button>
              )}
              <ButtonLink to={PATHS.products} size="sm">
                Browse products
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <div className="aspect-[16/10] animate-pulse bg-slate-200" />
          <div className="space-y-2 p-5">
            <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

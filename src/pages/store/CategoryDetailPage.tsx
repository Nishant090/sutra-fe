import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import axios from "axios";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  FolderX,
  PackageSearch,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import ProductGrid from "../../features/products/components/ProductGrid";
import {
  getCategories,
  getCategoryById,
} from "../../features/categories/api/category.api";
import { getProducts } from "../../features/products/api/product.api";
import type { Category } from "../../features/categories/types/category.type";
import { getProductMinPrice, getProductStock, type Product } from "../../features/products/types/product.type";
import { PATHS } from "../../routes/paths";

type SortOption = "newest" | "price_asc" | "price_desc" | "name_asc";

export default function CategoryDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <CategoryNotFound />;
  }

  return <CategoryDetailContent key={id} id={id} />;
}

function CategoryDetailContent({ id }: { id: string }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    let ignore = false;

    async function loadCategoryData() {
      try {
        const [categoryData, productList, categoryList] = await Promise.all([
          getCategoryById(id),
          getProducts({ status: "active", categoryId: id, sort: "newest" }),
          getCategories().catch(() => [] as Category[]),
        ]);

        if (ignore) return;

        setCategory(categoryData);
        setProducts(productList);
        setAllCategories(categoryList);
      } catch (err) {
        if (ignore) return;

        if (
          axios.isAxiosError(err) &&
          (err.response?.status === 404 || err.response?.status === 400)
        ) {
          setNotFound(true);
        } else {
          console.error("Failed to load category:", err);
          setError("Unable to load this category. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCategoryData();

    return () => {
      ignore = true;
    };
  }, [id, retryCount]);

  function handleRetry() {
    setError("");
    setNotFound(false);
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (inStockOnly && getProductStock(product) === 0) return false;
      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered];
    if (sort === "price_asc") {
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
  }, [products, search, sort, inStockOnly]);

  const otherCategories = useMemo(
    () => allCategories.filter((item) => item._id !== id),
    [allCategories, id],
  );

  if (loading) {
    return <CategoryDetailSkeleton />;
  }

  if (notFound) {
    return <CategoryNotFound />;
  }

  if (error || !category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 lg:px-6">
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-danger/20 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-danger">
            <AlertTriangle size={18} />
            {error || "Category could not be loaded."}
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
      </div>
    );
  }

  const hasFilters = Boolean(search.trim() || inStockOnly || sort !== "newest");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-xs text-text-secondary sm:text-sm"
      >
        <Link to={PATHS.home} className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight size={14} className="shrink-0 text-slate-400" />
        <Link
          to={PATHS.categories}
          className="transition-colors hover:text-primary"
        >
          Categories
        </Link>
        <ChevronRight size={14} className="shrink-0 text-slate-400" />
        <span className="truncate font-medium text-text-primary">
          {category.name}
        </span>
      </nav>

      {/* Category banner */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="size-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-primary-light sm:size-28">
            {category.imageUrl ? (
              <img
                src={category.imageUrl}
                alt={category.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-primary">
                {category.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                Category
              </span>
              <span className="text-xs font-medium text-text-secondary">
                {products.length} {products.length === 1 ? "product" : "products"}
              </span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
              {category.name}
            </h1>

            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {category.description?.trim() ||
                `Explore all available products in ${category.name}.`}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <ButtonLink to={PATHS.categories} variant="secondary" size="sm">
              All categories
            </ButtonLink>
            <ButtonLink to={PATHS.products} size="sm">
              All products
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Filter toolbar (shown when category has products) */}
      {products.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search in ${category.name}...`}
              aria-label={`Search products in ${category.name}`}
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

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setInStockOnly((prev) => !prev)}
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
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 cursor-pointer rounded-xl border border-border bg-surface pl-9 pr-8 text-sm font-medium text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              >
                <option value="newest">Newest arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<X size={14} />}
                onClick={() => {
                  setSearch("");
                  setSort("newest");
                  setInStockOnly(false);
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Products grid */}
      <div className="mt-8">
        {filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-4 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <PackageSearch size={24} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-text-primary">
              {products.length === 0
                ? `No products in ${category.name} yet`
                : "No matching products"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              {products.length === 0
                ? "Browse other categories or check all available products in the store."
                : "Try clearing your search or stock filter to see everything in this category."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasFilters && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setSort("newest");
                    setInStockOnly(false);
                  }}
                >
                  Clear filters
                </Button>
              )}
              <ButtonLink to={PATHS.products} size="sm">
                View all products
              </ButtonLink>
            </div>
          </div>
        )}
      </div>

      {/* Quick links to other categories */}
      {otherCategories.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="text-base font-semibold text-text-primary">
            Explore other categories
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {otherCategories.map((item) => (
              <Link
                key={item._id}
                to={PATHS.category(item._id)}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-primary/40 hover:bg-primary-light hover:text-primary"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CategoryNotFound() {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <FolderX size={28} />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-text-primary">
        Category not found
      </h1>
      <p className="mt-2 text-sm text-text-secondary">
        This category may have been removed or the link might be incorrect.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink
          to={PATHS.home}
          variant="secondary"
          leftIcon={<ArrowLeft size={16} />}
        >
          Back to home
        </ButtonLink>
        <ButtonLink to={PATHS.categories}>All categories</ButtonLink>
      </div>
    </section>
  );
}

function CategoryDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      <div className="mb-6 h-4 w-48 animate-pulse rounded bg-slate-200" />
      <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border bg-surface"
          >
            <div className="aspect-[4/5] animate-pulse bg-stone-200" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-16 animate-pulse rounded bg-stone-200" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200" />
              <div className="h-5 w-20 animate-pulse rounded bg-stone-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

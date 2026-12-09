import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  RefreshCw,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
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

const MARQUEE_ITEMS = [
  "New Season 2026",
  "Breathable Natural Fabrics",
  "Small-Batch Tailoring",
  "Timeless Everyday Silhouettes",
  "Curated Wardrobe Essentials",
  "Designed With Intention",
];

const ATELIER_PILLARS = [
  {
    icon: Scissors,
    title: "Small-batch craft",
    description: "Cut and finished in thoughtful runs with attention to every seam.",
  },
  {
    icon: Sparkles,
    title: "Tactile fabrics",
    description: "Selected for drape, breathability, and comfort from morning to dusk.",
  },
  {
    icon: Truck,
    title: "Insured delivery",
    description: "Carefully packaged and dispatched swiftly straight to your doorstep.",
  },
  {
    icon: RotateCcw,
    title: "Easy support",
    description: "Simple sizing guidance and hassle-free assistance when you need it.",
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadHomeData() {
      try {
        const [categoryList, productList] = await Promise.all([
          getCategories(),
          getProducts({ status: "active", sort: "newest", limit: 12 }),
        ]);

        if (ignore) return;

        setCategories(categoryList);
        setProducts(productList);
      } catch (err) {
        if (ignore) return;
        console.error("Failed to load home page:", err);
        setError("Unable to load the store. Please try again.");
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadHomeData();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  }

  const slides = useMemo(() => buildHeroSlides(products), [products]);

  const spotlightProduct = useMemo(
    () => products.find((product) => product.images.length > 0) ?? null,
    [products],
  );

  // Only show quick tabs for categories that actually appear in loaded arrivals
  const arrivalCategories = useMemo(() => {
    const presentIds = new Set<string>();
    for (const product of products) {
      const catId =
        typeof product.categoryId === "string"
          ? product.categoryId
          : product.categoryId?._id;
      if (catId) presentIds.add(catId);
    }
    return categories.filter((cat) => presentIds.has(cat._id)).slice(0, 5);
  }, [categories, products]);

  const visibleProducts = useMemo(() => {
    if (activeCategoryTab === "all") {
      return products.slice(0, 8);
    }

    return products
      .filter((product) => {
        const catId =
          typeof product.categoryId === "string"
            ? product.categoryId
            : product.categoryId?._id;
        return catId === activeCategoryTab;
      })
      .slice(0, 8);
  }, [products, activeCategoryTab]);

  return (
    <>
      <HeroSlider slides={slides} />

      {/* Editorial marquee strip */}
      <div className="overflow-hidden border-y border-stone-800 bg-primary py-3 text-primary-light">
        <div className="group flex w-max animate-marquee motion-reduce:animate-none hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-8 pr-8"
            >
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center gap-8 text-[11px] font-medium uppercase tracking-[0.22em]"
                >
                  <span>{item}</span>
                  <span className="size-1 rounded-full bg-accent" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 lg:space-y-24 lg:px-6 lg:py-16">
        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-2xl border border-danger/20 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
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

        {/* Categories */}
        {(loading || categories.length > 0) && (
          <section className="animate-fade-up motion-reduce:animate-none">
            <SectionHeading
              eyebrow="Curated Collections"
              title="Shop by category"
              description="Silhouettes and wardrobe staples organized by mood and occasion."
              action={
                !loading &&
                categories.length > 0 && (
                  <Link
                    to={PATHS.categories}
                    className="group/link inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:text-accent"
                  >
                    <span>View all categories</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover/link:translate-x-0.5"
                    />
                  </Link>
                )
              }
            />

            {loading ? (
              <CategorySkeleton />
            ) : (
              <CategorySlider categories={categories} />
            )}
          </section>
        )}

        {/* New arrivals with interactive quick-filter tabs */}
        <section className="animate-fade-up motion-reduce:animate-none">
          <SectionHeading
            eyebrow="Fresh From The Studio"
            title="New arrivals"
            description="Our latest garments and seasonal essentials, ready to wear."
            action={
              !loading &&
              products.length > 0 && (
                <Link
                  to={PATHS.products}
                  className="group/link inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:text-accent"
                >
                  <span>Shop all products</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover/link:translate-x-0.5"
                  />
                </Link>
              )
            }
          />

          {/* Quick category tabs */}
          {!loading && arrivalCategories.length > 1 && (
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setActiveCategoryTab("all")}
                aria-pressed={activeCategoryTab === "all"}
                className={[
                  "shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors sm:text-sm",
                  activeCategoryTab === "all"
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-text-primary",
                ].join(" ")}
              >
                All arrivals
              </button>

              {arrivalCategories.map((category) => {
                const isActive = activeCategoryTab === category._id;
                return (
                  <button
                    key={category._id}
                    type="button"
                    onClick={() => setActiveCategoryTab(category._id)}
                    aria-pressed={isActive}
                    className={[
                      "shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors sm:text-sm",
                      isActive
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:text-text-primary",
                    ].join(" ")}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <ProductSkeleton />
          ) : visibleProducts.length > 0 ? (
            <ProductGrid products={visibleProducts} />
          ) : (
            !error && (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
                <p className="font-display text-xl font-medium text-text-primary">
                  New pieces arriving soon
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Our next capsule collection is being prepared.
                </p>
              </div>
            )
          )}
        </section>

        {/* Editorial Lookbook / Brand Story */}
        <section className="overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="grid items-stretch lg:grid-cols-12">
            {/* Visual side */}
            <div className="relative min-h-[20rem] overflow-hidden bg-primary-light lg:col-span-6 lg:min-h-[28rem]">
              {spotlightProduct ? (
                <Link
                  to={PATHS.product(spotlightProduct._id)}
                  className="group block h-full w-full"
                >
                  <img
                    src={spotlightProduct.images[0].imageUrl}
                    alt={spotlightProduct.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/80">
                        In the Spotlight
                      </p>
                      <p className="mt-0.5 font-display text-2xl font-semibold">
                        {spotlightProduct.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold text-primary transition-colors group-hover:bg-white">
                      View piece
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#EFE9E1] via-[#FAF8F5] to-[#E6DDD1] p-8 sm:p-12">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                    Sutra Lookbook
                  </span>
                  <p className="font-display text-4xl italic leading-tight text-primary sm:text-5xl">
                    “Style is quiet confidence woven into every thread.”
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] text-text-secondary">
                    Season 2026 · Atelier Edit
                  </p>
                </div>
              )}
            </div>

            {/* Copy side */}
            <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6 lg:p-14">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                The Sutra Edit
              </p>

              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-text-primary sm:text-4xl">
                Designed for movement, tailored to endure
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-text-secondary sm:text-base">
                Every piece in our wardrobe is created to transition effortlessly
                between quiet mornings and evening gatherings—combining honest
                materials with clean, enduring lines.
              </p>

              <div className="mt-7 space-y-4 border-t border-border pt-6">
                <div className="flex items-start gap-3">
                  <span className="font-display text-lg font-semibold text-accent">
                    01
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Breathable natural textures
                    </p>
                    <p className="text-xs text-text-secondary">
                      Soft cottons, linens, and textured weaves chosen for all-day comfort.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="font-display text-lg font-semibold text-accent">
                    02
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      Versatile earth-toned palette
                    </p>
                    <p className="text-xs text-text-secondary">
                      Pieces that pair effortlessly across seasons and occasions.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink to={PATHS.products} size="lg" className="rounded-full px-7">
                  Discover the collection
                </ButtonLink>
                <ButtonLink
                  to={PATHS.categories}
                  variant="secondary"
                  size="lg"
                  className="rounded-full"
                >
                  Explore categories
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        {/* Atelier standards */}
        <section>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ATELIER_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-text-primary">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Private preview / Newsletter */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C1917] via-[#28221E] to-[#3A2D25] px-6 py-12 text-white sm:px-12 lg:py-14">
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-amber-200">
                <ShieldCheck size={14} />
                The Sutra Dispatch
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                First access to new capsule drops
              </h2>
              <p className="mt-2 text-sm text-white/75">
                Receive lookbook notes, seasonal restocks, and private previews
                before collections go live.
              </p>
            </div>

            {subscribed ? (
              <div
                role="status"
                className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm text-white backdrop-blur-xs"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                  <Check size={16} />
                </span>
                <span>
                  You&apos;re on the list. Watch your inbox for our next release.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for style updates"
                  className="h-12 flex-1 rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white placeholder:text-white/55 focus:border-white focus:outline-none"
                />
                <Button
                  type="submit"
                  size="lg"
                  className="rounded-full bg-white px-7 text-primary hover:bg-primary-light"
                >
                  Join list
                </Button>
              </form>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

// Portrait placeholder cards shown while data loads
function CategorySkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="w-44 shrink-0 sm:w-56">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-stone-200" />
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
  );
}

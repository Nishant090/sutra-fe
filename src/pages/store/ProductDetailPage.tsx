import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import axios from "axios";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Minus,
  PackageX,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { useAuthStore } from "../../features/auth/store/auth.store";
import { useCartStore } from "../../features/cart/store/cart.store";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import SectionHeading from "../../components/ui/SectionHeading";

import ProductGallery from "../../features/products/components/ProductGallery";
import ProductGrid from "../../features/products/components/ProductGrid";
import {
  getProductById,
  getProducts,
} from "../../features/products/api/product.api";
import { getProductStock, type Product } from "../../features/products/types/product.type";
import ReviewsSection from "../../features/reviews/components/ReviewsSection";
import StarRating from "../../features/reviews/components/StarRating";

import { formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <ProductNotFound />;
  }

  // Keying by id resets gallery, quantity, and feedback cleanly on navigation
  return <ProductDetailContent key={id} id={id} />;
}

function ProductDetailContent({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedQty, setSelectedQty] = useState(1);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [addedToBag, setAddedToBag] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // The newest rating, sent up by the reviews section after a review is
  // written, edited or deleted. Until then we use the product's saved rating.
  const [ratingOverride, setRatingOverride] = useState<{
    average: number;
    count: number;
  } | null>(null);

  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const addItem = useCartStore((state) => state.addItem);
  const isCartLoading = useCartStore((state) => state.isLoading);

  const [cartError, setCartError] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      try {
        const fetched = await getProductById(id);
        if (ignore) return;

        setProduct(fetched);
        setSelectedVariantIndex(0);
        setSelectedQty(1);

        // Fetch related active products from the same category (or newest fallback)
        const categoryId =
          typeof fetched.categoryId === "string"
            ? fetched.categoryId
            : fetched.categoryId?._id;

        try {
          const candidates = await getProducts({
            status: "active",
            categoryId: categoryId || undefined,
            sort: "newest",
            limit: 5,
          });

          if (ignore) return;

          let filtered = candidates
            .filter((item) => item._id !== fetched._id)
            .slice(0, 4);

          if (filtered.length === 0 && categoryId) {
            const fallback = await getProducts({
              status: "active",
              sort: "newest",
              limit: 5,
            });
            if (ignore) return;
            filtered = fallback
              .filter((item) => item._id !== fetched._id)
              .slice(0, 4);
          }

          setRelatedProducts(filtered);
        } catch (relatedError) {
          console.error("Failed to load related products:", relatedError);
        }
      } catch (err) {
        if (ignore) return;

        if (
          axios.isAxiosError(err) &&
          (err.response?.status === 404 || err.response?.status === 400)
        ) {
          setNotFound(true);
        } else {
          console.error("Failed to load product:", err);
          setError("Unable to load product details. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadProduct();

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

  function handleDecreaseQty() {
    setSelectedQty((qty) => Math.max(1, qty - 1));
    setAddedToBag(false);
  }

  function handleIncreaseQty() {
    if (!product) return;
    const stock = product.variants[selectedVariantIndex]?.quantity ?? 0;
    setSelectedQty((qty) => Math.min(stock, qty + 1));
    setAddedToBag(false);
  }


  async function handleAddToBag() {
    if (!product) return;

    const selectedVariant = product.variants[selectedVariantIndex];

    if (
      !selectedVariant ||
      selectedVariant.quantity < selectedQty ||
      product.status !== "active"
    ) {
      return;
    }

    // Customer must be logged in to use the cart
    if (!user) {
      navigate(PATHS.login);
      return;
    }

    setCartError("");
    setAddedToBag(false);

    try {
      await addItem({
        productId: product._id,
        variantSku: selectedVariant.sku,
        quantity: selectedQty,
      });

      setAddedToBag(true);

    } catch (error) {
      console.error("Add to cart failed:", error);

      if (axios.isAxiosError(error)) {
        setCartError(
          error.response?.data?.message ||
          "Unable to add this item. Please try again."
        );
      } else {
        setCartError("Something went wrong. Please try again.");
      }
    }
  }


  async function handleShare() {
    const shareUrl = window.location.href;

    if (navigator.share && product) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} on Sutra`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copying link
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (notFound) {
    return <ProductNotFound />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 lg:px-6">
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-danger/20 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-danger" />
            <div>
              <h1 className="text-base font-semibold text-text-primary">
                Something went wrong
              </h1>
              <p className="mt-1 text-sm text-danger">
                {error || "Product details could not be loaded."}
              </p>
            </div>
          </div>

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

  const category =
    typeof product.categoryId === "string" ? null : product.categoryId;
  const selectedVariant = product.variants[selectedVariantIndex] ?? product.variants[0];
  const variantStock = selectedVariant?.quantity ?? 0;
  const variantPrice = selectedVariant?.price ?? 0;
  const outOfStock = !selectedVariant || variantStock === 0;
  const lowStock = variantStock > 0 && variantStock <= 5;
  const isInactive = product.status !== "active";
  const canOrder = !outOfStock && !isInactive;

  const rating = ratingOverride ?? {
    average: product.ratingAverage ?? 0,
    count: product.ratingCount ?? 0,
  };

  const addedDate = new Date(product.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-text-secondary sm:text-sm"
      >
        <Link to={PATHS.home} className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight size={14} className="shrink-0 text-slate-400" />
        <Link
          to={PATHS.products}
          className="transition-colors hover:text-primary"
        >
          Shop
        </Link>

        {category && (
          <>
            <ChevronRight size={14} className="shrink-0 text-slate-400" />
            <Link
              to={PATHS.category(category._id)}
              className="transition-colors hover:text-primary"
            >
              {category.name}
            </Link>
          </>
        )}

        <ChevronRight size={14} className="shrink-0 text-slate-400" />
        <span className="truncate font-medium text-text-primary">
          {product.name}
        </span>
      </nav>

      {/* Main 2-column product section */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left: Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery
            images={product.images}
            productName={product.name}
            quantity={variantStock}
          />
        </div>

        {/* Right: Info & actions */}
        <div className="space-y-6 lg:col-span-5">
          {/* Category & Brand */}
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <Link
                to={PATHS.category(category._id)}
                className="inline-flex items-center rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
              >
                {category.name}
              </Link>
            )}

            {product.brand && (
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary">
                {product.brand}
              </span>
            )}
          </div>

          {/* Title */}
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
              {product.name}
            </h1>

            {/* Rating: jumps down to the reviews */}
            <a
              href="#reviews"
              className="mt-3 inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
            >
              {rating.count > 0 ? (
                <>
                  <StarRating value={rating.average} size={18} />
                  <span className="font-semibold text-text-primary">
                    {rating.average.toFixed(1)}
                  </span>
                  <span>
                    ({rating.count} {rating.count === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span>No reviews yet</span>
              )}
            </a>

            {/* Price & Stock status */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                {formatPrice(variantPrice)}
              </p>

              {isInactive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-text-secondary">
                  <span className="size-1.5 rounded-full bg-slate-400" />
                  Currently unlisted
                </span>
              ) : outOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-danger">
                  <span className="size-1.5 rounded-full bg-danger" />
                  Out of stock
                </span>
              ) : lowStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-warning">
                  <span className="size-1.5 rounded-full bg-warning" />
                  Low stock · Only {variantStock} left
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-success">
                  <span className="size-1.5 rounded-full bg-success" />
                  In stock ({variantStock} available)
                </span>
              )}
            </div>
          </div>

          {/* Variant selection */}
          {product.variants.length > 0 && (
            <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <label htmlFor="product-variant" className="text-sm font-semibold text-text-primary">Choose a variant</label>
              <select id="product-variant" value={selectedVariantIndex} onChange={(event) => { setSelectedVariantIndex(Number(event.target.value)); setSelectedQty(1); setAddedToBag(false); }} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                {product.variants.map((variant, index) => (
                  <option key={variant._id ?? variant.sku} value={index}>{Object.entries(variant.attributes).map(([key, value]) => `${key}: ${value}`).join(" · ")} — {variant.sku}{variant.quantity === 0 ? " (Out of stock)" : ""}</option>
                ))}
              </select>
              {selectedVariant && <p className="text-xs text-text-secondary">SKU: <span className="font-semibold text-text-primary">{selectedVariant.sku}</span></p>}
            </div>
          )}

          {/* Description */}
          <div className="border-t border-border pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              About this product
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-secondary sm:text-[15px]">
              {product.description?.trim() ||
                "No detailed description has been added for this product yet."}
            </p>
          </div>

          {/* Purchase panel */}
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-xs">
            {isInactive && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-warning">
                This product is currently unavailable for purchase.
              </div>
            )}

            {/* Quantity selector */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-text-primary">Quantity</p>
                <p className="text-xs text-text-secondary">
                  {outOfStock
                    ? "No units available"
                    : `${variantStock} in stock`}
                </p>
              </div>

              <div className="inline-flex items-center rounded-xl border border-border bg-background p-1">
                <button
                  type="button"
                  onClick={handleDecreaseQty}
                  disabled={!canOrder || selectedQty <= 1}
                  aria-label="Decrease quantity"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-primary transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={15} />
                </button>

                <span
                  aria-live="polite"
                  className="min-w-10 text-center text-sm font-semibold text-text-primary"
                >
                  {outOfStock ? 0 : selectedQty}
                </span>

                <button
                  type="button"
                  onClick={handleIncreaseQty}
                  disabled={!canOrder || selectedQty >= variantStock}
                  aria-label="Increase quantity"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-text-primary transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            {/* Subtotal preview when buying 2+ */}
            {canOrder && selectedQty > 1 && (
              <div className="flex items-center justify-between border-t border-border/70 pt-3 text-sm">
                <span className="text-text-secondary">
                  Subtotal ({selectedQty} items)
                </span>
                <span className="font-semibold text-text-primary">
                  {formatPrice(variantPrice * selectedQty)}
                </span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5">

              {cartError && (
                <div
                  role="alert"
                  className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2 text-sm text-danger"
                >
                  {cartError}
                </div>
              )}

              <Button
                size="lg"
                fullWidth
                loading={isCartLoading}
                disabled={!canOrder}
                variant={addedToBag ? "success" : "primary"}
                leftIcon={
                  addedToBag ? <Check size={18} /> : <ShoppingBag size={18} />
                }
                onClick={() => void handleAddToBag()}
              >
                {isInactive
                  ? "Currently unavailable"
                  : outOfStock
                    ? "Out of stock"
                    : addedToBag
                      ? "Added to bag"
                      : "Add to bag"}
              </Button>


              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  leftIcon={
                    <Heart
                      size={16}
                      className={saved ? "fill-danger text-danger" : ""}
                    />
                  }
                  onClick={() => setSaved((prev) => !prev)}
                >
                  {saved ? "Saved" : "Save"}
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  leftIcon={
                    copiedLink ? (
                      <Check size={16} className="text-success" />
                    ) : (
                      <Share2 size={16} />
                    )
                  }
                  onClick={() => void handleShare()}
                >
                  {copiedLink ? "Link copied" : "Share"}
                </Button>
              </div>
            </div>

            {addedToBag && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 text-xs text-success"
              >
                <span className="font-semibold">
                  Selected {selectedQty} × {product.name}.
                </span>{" "}
                <Link to={PATHS.cart} className="font-semibold underline">
                  View your bag
                </Link>
              </div>
            )}
          </div>

          {/* Product specifications */}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Product details
            </h2>

            <dl className="mt-3 divide-y divide-border/70 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-text-secondary">Brand</dt>
                <dd className="font-medium text-text-primary">
                  {product.brand || "Sutra"}
                </dd>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <dt className="text-text-secondary">Category</dt>
                <dd className="font-medium text-text-primary">
                  {category ? (
                    <Link
                      to={PATHS.category(category._id)}
                      className="text-primary hover:underline"
                    >
                      {category.name}
                    </Link>
                  ) : (
                    "General"
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <dt className="text-text-secondary">Availability</dt>
                <dd className="font-medium text-text-primary">
                  {outOfStock ? "Out of stock" : `${getProductStock(product)} units total`}
                </dd>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <dt className="text-text-secondary">Added on</dt>
                <dd className="font-medium text-text-primary">{addedDate}</dd>
              </div>
            </dl>
          </div>

          {/* Store assurances */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-border bg-surface p-3 text-center">
              <ShieldCheck size={18} className="mx-auto text-primary" />
              <p className="mt-1.5 text-xs font-medium text-text-primary">
                Quality checked
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3 text-center">
              <Truck size={18} className="mx-auto text-primary" />
              <p className="mt-1.5 text-xs font-medium text-text-primary">
                Safe delivery
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3 text-center">
              <RotateCcw size={18} className="mx-auto text-primary" />
              <p className="mt-1.5 text-xs font-medium text-text-primary">
                Easy support
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer reviews */}
      <ReviewsSection
        productId={product._id}
        onSummaryChange={setRatingOverride}
      />

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <SectionHeading
            title={
              category ? `More in ${category.name}` : "You might also like"
            }
            description="Explore similar products from our collection."
            action={
              <Link
                to={PATHS.products}
                className="shrink-0 text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            }
          />

          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}

function ProductNotFound() {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <PackageX size={28} />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-text-primary">
        Product not found
      </h1>
      <p className="mt-2 text-sm text-text-secondary">
        This product may have been removed or the link might be incorrect.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink
          to={PATHS.home}
          variant="secondary"
          leftIcon={<ArrowLeft size={16} />}
        >
          Back to home
        </ButtonLink>
        <ButtonLink to={PATHS.products}>Browse shop</ButtonLink>
      </div>
    </section>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      <div className="mb-6 h-4 w-56 animate-pulse rounded bg-slate-200" />

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="aspect-square animate-pulse rounded-2xl bg-slate-200" />
          <div className="flex gap-2.5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="size-20 shrink-0 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="flex gap-2">
            <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
          </div>

          <div className="space-y-2">
            <div className="h-8 w-4/5 animate-pulse rounded bg-slate-200" />
            <div className="h-8 w-1/3 animate-pulse rounded bg-slate-200" />
          </div>

          <div className="space-y-2 border-t border-border pt-5">
            <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
          </div>

          <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
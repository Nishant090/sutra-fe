import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { useAuthStore } from "../../features/auth/store/auth.store";
import { useCartStore } from "../../features/cart/store/cart.store";
import { formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

export default function CartPage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const error = useCartStore((state) => state.error);

  const fetchCart = useCartStore((state) => state.fetchCart);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => {
    if (isCheckingAuth) return;

    if (!user) {
      navigate(PATHS.login, { replace: true });
      return;
    }

    void fetchCart().catch(() => {});
  }, [user, isCheckingAuth, navigate, fetchCart]);

  async function handleQuantityChange(
    productId: string,
    variantSku: string,
    quantity: number
  ) {
    try {
      await updateItem(productId, variantSku, quantity);
    } catch {
      // The cart store already records the error.
    }
  }

  async function handleRemove(
    productId: string,
    variantSku: string
  ) {
    try {
      await removeItem(productId, variantSku);
    } catch {
      // The cart store already records the error.
    }
  }

  if (isCheckingAuth || (user && isLoading && !cart)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-text-secondary">
          Loading your shopping bag...
        </p>
      </div>
    );
  }

  if (!user) return null;

  const items = cart?.items ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to={PATHS.products}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={16} />
          Continue shopping
        </Link>

        <h1 className="mt-5 font-display text-3xl font-semibold text-text-primary">
          Your Shopping Bag
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          {cart?.totalItems ?? 0} items in your bag
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <ShoppingBag
            size={42}
            className="mx-auto text-text-secondary"
          />

          <h2 className="mt-4 text-xl font-semibold text-text-primary">
            Your bag is empty
          </h2>

          <p className="mt-2 text-sm text-text-secondary">
            Looks like you haven't added anything yet.
          </p>

          <Link to={PATHS.products} className="mt-6 inline-block">
            <Button>Start shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart items */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <article
                key={`${item.productId}-${item.variantSku}`}
                className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row"
              >
                <div className="size-28 shrink-0 overflow-hidden rounded-lg bg-background">
                  {item.images[0]?.imageUrl ? (
                    <img
                      src={item.images[0].imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-text-secondary">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-semibold text-text-primary">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-sm text-text-secondary">
                      SKU: {item.variantSku}
                    </p>

                    {Object.entries(item.attributes).map(
                      ([key, value]) => (
                        <p
                          key={key}
                          className="mt-1 text-sm text-text-secondary"
                        >
                          {key}: {value}
                        </p>
                      )
                    )}

                    <p className="mt-2 text-sm font-medium text-primary">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center rounded-lg border border-border">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={isLoading || item.quantity <= 1}
                        onClick={() =>
                          void handleQuantityChange(
                            item.productId,
                            item.variantSku,
                            item.quantity - 1
                          )
                        }
                        className="p-2 text-text-primary hover:bg-background disabled:opacity-40"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-9 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={
                          isLoading ||
                          item.quantity >= item.availableStock
                        }
                        onClick={() =>
                          void handleQuantityChange(
                            item.productId,
                            item.variantSku,
                            item.quantity + 1
                          )
                        }
                        className="p-2 text-text-primary hover:bg-background disabled:opacity-40"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="font-semibold text-text-primary">
                        {formatPrice(item.lineTotal)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        disabled={isLoading}
                        onClick={() =>
                          void handleRemove(
                            item.productId,
                            item.variantSku
                          )
                        }
                        className="text-danger hover:text-red-800 disabled:opacity-40"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {item.quantity > item.availableStock && (
                    <p className="text-xs text-danger">
                      Please reduce the quantity. Only{" "}
                      {item.availableStock} available.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Order summary */}
          <aside className="h-fit rounded-xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text-primary">
              Order Summary
            </h2>

            <div className="mt-5 flex justify-between text-sm">
              <span className="text-text-secondary">
                Subtotal
              </span>

              <span className="font-semibold text-text-primary">
                {formatPrice(cart?.subtotal ?? 0)}
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span className="text-text-secondary">
                Shipping
              </span>

              <span className="text-text-secondary">
                Calculated at checkout
              </span>
            </div>

            <div className="my-5 border-t border-border" />

            <div className="flex justify-between">
              <span className="font-semibold text-text-primary">
                Total
              </span>

              <span className="text-xl font-bold text-primary">
                {formatPrice(cart?.subtotal ?? 0)}
              </span>
            </div>

            <ButtonLink
              to={PATHS.checkout}
              fullWidth
              size="lg"
              className="mt-6"
            >
              Proceed to checkout
            </ButtonLink>

            <p className="mt-3 text-center text-xs text-text-secondary">
              Shipping and payment will be calculated during checkout.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
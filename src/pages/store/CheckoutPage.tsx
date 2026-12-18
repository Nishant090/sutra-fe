import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ShoppingBag } from "lucide-react";

import Button from "../../components/ui/Button";
import FormField from "../../components/ui/form/FormField";
import Input from "../../components/ui/form/Input";
import { addAddress, getAddresses } from "../../features/account/api/account.api";
import type { SavedAddress } from "../../features/account/types/account.type";
import { useAuthStore } from "../../features/auth/store/auth.store";
import { useCartStore } from "../../features/cart/store/cart.store";
import {
  createOrder,
  getOrderError,
  startKhaltiPayment,
  startPaybridgePayment,
} from "../../features/orders/api/order.api";
import { PROVINCES, SHIPPING_FEE } from "../../features/orders/constants";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "../../features/orders/schemas/order.schema";
import { formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

// Is this address already saved? (so we never save the same one twice)
function isAlreadySaved(
  saved: SavedAddress[],
  address: Omit<SavedAddress, "_id" | "label" | "isDefault">
): boolean {
  const key = (item: Omit<SavedAddress, "_id" | "label" | "isDefault">) =>
    [
      item.fullName,
      item.phone,
      item.province,
      item.district,
      item.municipality,
      item.ward,
      item.street,
      item.landmark,
    ]
      .map((part) => part.trim().toLowerCase())
      .join("|");

  return saved.some((item) => key(item) === key(address));
}

export default function CheckoutPage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const cart = useCartStore((state) => state.cart);
  const isCartLoading = useCartStore((state) => state.isLoading);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const [serverError, setServerError] = useState("");
  // Stays true while the browser is leaving for the payment page
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Addresses saved in the customer's account
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  // "" = typing a new address, otherwise the id of the chosen saved address
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [saveForLater, setSaveForLater] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name ?? "",
      phone: "",
      province: "",
      district: "",
      municipality: "",
      ward: "",
      street: "",
      landmark: "",
      paymentMethod: "cod",
    },
  });

  const selectedMethod = useWatch({ control, name: "paymentMethod" });

  // Always show the latest cart, prices and stock
  useEffect(() => {
    void fetchCart().catch(() => {});
  }, [fetchCart]);

  // Put a saved address into the form
  const applyAddress = useCallback(
    (address: SavedAddress) => {
      setValue("fullName", address.fullName);
      setValue("phone", address.phone);
      setValue("province", address.province);
      setValue("district", address.district);
      setValue("municipality", address.municipality);
      setValue("ward", address.ward);
      setValue("street", address.street);
      setValue("landmark", address.landmark);
      clearErrors();
    },
    [setValue, clearErrors]
  );

  // Load the saved addresses once and start with the default one
  useEffect(() => {
    let ignore = false;

    async function loadAddresses() {
      try {
        const list = await getAddresses();

        if (ignore) return;

        setSavedAddresses(list);

        const preferred = list.find((address) => address.isDefault);

        if (preferred) {
          setSelectedAddressId(preferred._id);
          applyAddress(preferred);
        }
      } catch {
        // Saved addresses are only a shortcut. The form works without them.
      }
    }

    void loadAddresses();

    return () => {
      ignore = true;
    };
  }, [applyAddress]);

  // Choose a saved address, or "Use a different address"
  function handleSelectAddress(addressId: string) {
    setSelectedAddressId(addressId);

    const address = savedAddresses.find((item) => item._id === addressId);

    if (address) {
      applyAddress(address);
      return;
    }

    // A new address: start empty (keep the customer's name)
    setValue("fullName", user?.name ?? "");
    setValue("phone", "");
    setValue("province", "");
    setValue("district", "");
    setValue("municipality", "");
    setValue("ward", "");
    setValue("street", "");
    setValue("landmark", "");
    clearErrors();
  }

  const onSubmit = async (values: CheckoutFormValues) => {
    setServerError("");

    // Split the form into the shape the backend expects
    const { paymentMethod, ...shippingAddress } = values;

    try {
      const order = await createOrder({ shippingAddress, paymentMethod });

      // Remember a NEW address for next time. This never blocks the order:
      // if saving fails, we carry on.
      if (
        selectedAddressId === "" &&
        saveForLater &&
        savedAddresses.length < 5 &&
        !isAlreadySaved(savedAddresses, shippingAddress)
      ) {
        try {
          await addAddress({
            ...shippingAddress,
            label: "",
            isDefault: savedAddresses.length === 0,
          });
        } catch {
          // ignore
        }
      }

      // Online payment: the order exists but is unpaid, so send the customer
      // to the payment page. The cart stays until the payment is confirmed.
      if (paymentMethod !== "cod") {
        try {
          const start =
            paymentMethod === "khalti"
              ? startKhaltiPayment
              : startPaybridgePayment;

          const { paymentUrl } = await start(order._id);

          if (paymentUrl) {
            setIsRedirecting(true);
            window.location.assign(paymentUrl);
            return;
          }
        } catch (error: unknown) {
          // The order is saved. Show it with a "Pay now" button
          // so the customer can try again.
          navigate(PATHS.order(order._id), {
            replace: true,
            state: { paymentError: getOrderError(error) },
          });
          return;
        }

        navigate(PATHS.order(order._id), { replace: true });
        return;
      }

      // COD: go to the confirmation page, then refresh the cart
      // (the backend emptied it) so the header count updates.
      navigate(PATHS.order(order._id), {
        replace: true,
        state: { justPlaced: true },
      });

      void fetchCart().catch(() => {});
    } catch (error: unknown) {
      setServerError(getOrderError(error));
    }
  };

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const total = subtotal + SHIPPING_FEE;

  // Someone else bought stock after this item was added to the bag
  const hasStockIssue = items.some(
    (item) => item.quantity > item.availableStock
  );

  if (!cart && isCartLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-text-secondary">Loading checkout...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ShoppingBag size={42} className="mx-auto text-text-secondary" />

        <h1 className="mt-4 text-xl font-semibold text-text-primary">
          Your bag is empty
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          Add something to your bag before checking out.
        </p>

        <Link to={PATHS.products} className="mt-6 inline-block">
          <Button>Start shopping</Button>
        </Link>
      </section>
    );
  }

  const selectClass = (hasError: boolean) =>
    [
      "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-text-primary",
      "transition-colors focus:border-primary focus:outline-none",
      "focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100",
      hasError ? "border-danger" : "border-border",
    ].join(" ");

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={PATHS.cart}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
      >
        <ArrowLeft size={16} />
        Back to bag
      </Link>

      <h1 className="mt-5 font-display text-3xl font-semibold text-text-primary">
        Checkout
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: delivery + payment */}
        <form
          id="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-8 lg:col-span-2"
        >
          {/* Delivery information */}
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-text-primary">
              Delivery information
            </h2>

            {/* Addresses saved in the account */}
            {savedAddresses.length > 0 && (
              <fieldset className="mt-5">
                <legend className="sr-only">Saved addresses</legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {savedAddresses.map((address) => (
                    <label
                      key={address._id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-light/40"
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === address._id}
                        onChange={() => handleSelectAddress(address._id)}
                        disabled={isSubmitting}
                        className="mt-1"
                      />

                      <span className="min-w-0">
                        <span className="block font-semibold text-text-primary">
                          {address.label || address.fullName}
                          {address.isDefault && (
                            <span className="ml-2 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-semibold text-primary">
                              Default
                            </span>
                          )}
                        </span>

                        <span className="block text-xs text-text-secondary">
                          {address.street}, {address.municipality}-
                          {address.ward}, {address.district}
                        </span>
                      </span>
                    </label>
                  ))}

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-light/40">
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressId === ""}
                      onChange={() => handleSelectAddress("")}
                      disabled={isSubmitting}
                      className="mt-1"
                    />

                    <span className="font-semibold text-text-primary">
                      Use a different address
                    </span>
                  </label>
                </div>

                <Link
                  to={`${PATHS.account}?tab=addresses`}
                  className="mt-3 inline-block text-xs text-primary hover:underline"
                >
                  Manage saved addresses
                </Link>
              </fieldset>
            )}

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input
                {...register("fullName")}
                label="Full name"
                autoComplete="name"
                required
                disabled={isSubmitting}
                error={errors.fullName?.message}
              />

              <Input
                {...register("phone")}
                label="Phone number"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="98XXXXXXXX"
                autoComplete="tel"
                required
                disabled={isSubmitting}
                error={errors.phone?.message}
              />

              <FormField
                label="Province"
                htmlFor="province"
                required
                error={errors.province?.message}
              >
                <select
                  {...register("province")}
                  id="province"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.province)}
                  className={selectClass(Boolean(errors.province))}
                >
                  <option value="">Select province</option>
                  {PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </FormField>

              <Input
                {...register("district")}
                label="District"
                required
                disabled={isSubmitting}
                error={errors.district?.message}
              />

              <Input
                {...register("municipality")}
                label="Municipality"
                required
                disabled={isSubmitting}
                error={errors.municipality?.message}
              />

              <Input
                {...register("ward")}
                label="Ward number"
                inputMode="numeric"
                maxLength={2}
                required
                disabled={isSubmitting}
                error={errors.ward?.message}
              />

              <div className="sm:col-span-2">
                <Input
                  {...register("street")}
                  label="Street address"
                  autoComplete="street-address"
                  required
                  disabled={isSubmitting}
                  error={errors.street?.message}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  {...register("landmark")}
                  label="Landmark (optional)"
                  placeholder="Near a temple, school, shop..."
                  disabled={isSubmitting}
                  error={errors.landmark?.message}
                />
              </div>

              {selectedAddressId === "" && savedAddresses.length < 5 && (
                <label className="flex items-center gap-2 text-sm text-text-primary sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={saveForLater}
                    onChange={(event) => setSaveForLater(event.target.checked)}
                    disabled={isSubmitting}
                  />
                  Save this address for next time
                </label>
              )}
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-text-primary">
              Payment method
            </h2>

            <div className="mt-5 space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 has-checked:border-primary has-checked:bg-primary-light/40">
                <input
                  {...register("paymentMethod")}
                  type="radio"
                  value="cod"
                  className="mt-1"
                />

                <span>
                  <span className="block text-sm font-semibold text-text-primary">
                    Cash on Delivery
                  </span>
                  <span className="block text-xs text-text-secondary">
                    Pay in cash when your order arrives.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 has-checked:border-primary has-checked:bg-primary-light/40">
                <input
                  {...register("paymentMethod")}
                  type="radio"
                  value="paybridge"
                  className="mt-1"
                />

                <span>
                  <span className="block text-sm font-semibold text-text-primary">
                    Pay online
                  </span>
                  <span className="block text-xs text-text-secondary">
                    eSewa, Khalti or Fonepay. You choose on the next page.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </form>

        {/* Right: order summary */}
        <aside className="h-fit rounded-xl border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold text-text-primary">
            Order Summary
          </h2>

          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variantSku}`}
                className="flex gap-3"
              >
                <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-background">
                  {item.images[0]?.imageUrl && (
                    <img
                      src={item.images[0].imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {item.name}
                  </p>

                  <p className="text-xs text-text-secondary">
                    {Object.values(item.attributes).join(" · ")}
                  </p>

                  <p className="text-xs text-text-secondary">
                    Qty {item.quantity}
                  </p>
                </div>

                <p className="text-sm font-semibold text-text-primary">
                  {formatPrice(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <div className="my-5 border-t border-border" />

          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Subtotal</span>
            <span className="font-semibold text-text-primary">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="mt-3 flex justify-between text-sm">
            <span className="text-text-secondary">Shipping</span>
            <span className="font-semibold text-text-primary">
              {formatPrice(SHIPPING_FEE)}
            </span>
          </div>

          <div className="my-5 border-t border-border" />

          <div className="flex justify-between">
            <span className="font-semibold text-text-primary">Total</span>
            <span className="text-xl font-bold text-primary">
              {formatPrice(total)}
            </span>
          </div>

          {hasStockIssue && (
            <p role="alert" className="mt-4 text-sm text-danger">
              Some items are not available in the quantity you chose.{" "}
              <Link to={PATHS.cart} className="underline">
                Update your bag
              </Link>
              .
            </p>
          )}

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
            >
              {serverError}{" "}
              <Link to={PATHS.cart} className="underline">
                Review your bag
              </Link>
            </div>
          )}

          <Button
            type="submit"
            form="checkout-form"
            fullWidth
            size="lg"
            className="mt-6"
            loading={isSubmitting || isRedirecting}
            disabled={hasStockIssue}
          >
            {selectedMethod === "cod" ? "Place order" : "Continue to payment"}
          </Button>

          <p className="mt-3 text-center text-xs text-text-secondary">
            {selectedMethod === "cod"
              ? `You will pay ${formatPrice(total)} in cash on delivery.`
              : `You will pay ${formatPrice(total)} securely on the next page.`}
          </p>
        </aside>
      </div>
    </section>
  );
}
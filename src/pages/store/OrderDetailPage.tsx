import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import Button from "../../components/ui/Button";
import {
  cancelMyOrder,
  getMyOrder,
  getOrderError,
  startKhaltiPayment,
  startPaybridgePayment,
} from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_PROVIDER_LABEL,
  PAYMENT_STATUS_LABEL,
} from "../../features/orders/constants";
import type { Order } from "../../features/orders/types/order.type";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

// Shows one order. Right after checkout it also shows a thank-you message.
export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();

  const navState = location.state as {
    justPlaced?: boolean;
    paymentError?: string;
  } | null;

  const justPlaced = navState?.justPlaced === true;

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [payError, setPayError] = useState(navState?.paymentError ?? "");
  const [isPaying, setIsPaying] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    const id = orderId;
    if (!id) return;

    let ignore = false;

    async function loadOrder(id: string) {
      try {
        const data = await getMyOrder(id);
        if (!ignore) setOrder(data);
      } catch (err: unknown) {
        if (!ignore) setError(getOrderError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadOrder(id);

    return () => {
      ignore = true;
    };
  }, [orderId]);

  // Send the customer to the payment page for this order
  async function handlePay() {
    if (!order) return;

    setIsPaying(true);
    setPayError("");

    try {
      const start =
        order.payment.method === "khalti"
          ? startKhaltiPayment
          : startPaybridgePayment;

      const result = await start(order._id);

      if (result.paymentUrl) {
        window.location.assign(result.paymentUrl);
        return; // keep the button loading while the browser leaves
      }

      // The payment had already arrived
      setOrder(result.order);
    } catch (err: unknown) {
      setPayError(getOrderError(err));
    }

    setIsPaying(false);
  }

  // Cancel this order (the backend puts the stock back)
  async function handleCancel() {
    if (!order) return;

    setIsCancelling(true);
    setCancelError("");

    try {
      const updated = await cancelMyOrder(order._id);
      setOrder(updated);
      setShowCancelConfirm(false);
    } catch (err: unknown) {
      setCancelError(getOrderError(err));
    }

    setIsCancelling(false);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-text-secondary">Loading your order...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-text-primary">
          Order not found
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          {error || "We couldn't find this order."}
        </p>

        <Link to={PATHS.orders} className="mt-6 inline-block">
          <Button variant="secondary">View my orders</Button>
        </Link>
      </section>
    );
  }

  const address = order.shippingAddress;
  const orderNumber = order._id.slice(-8).toUpperCase();

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {justPlaced && (
        <div className="mb-8 rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
          <CheckCircle2 size={40} className="mx-auto text-success" />

          <h1 className="mt-3 font-display text-3xl font-semibold text-text-primary">
            Thank you for your order!
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            {order.payment.method === "cod"
              ? `Please keep ${formatPrice(order.totalAmount)} ready. You will pay in cash when your order arrives.`
              : "Your payment was received. We will start preparing your order."}
          </p>
        </div>
      )}

      <Link
        to={PATHS.orders}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
      >
        <ArrowLeft size={16} />
        All orders
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-text-primary">
            Order #{orderNumber}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {/* Cancel: only while pending and not paid */}
      {order.status === "pending" && order.payment.status !== "paid" && (
        <div className="mt-6">
          {showCancelConfirm ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <h3 className="font-semibold text-text-primary">
                Cancel this order?
              </h3>

              <p className="mt-1 text-sm text-text-secondary">
                This cannot be undone. You can place a new order any time.
              </p>

              {cancelError && (
                <p role="alert" className="mt-3 text-sm text-danger">
                  {cancelError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  variant="danger"
                  loading={isCancelling}
                  onClick={() => void handleCancel()}
                >
                  Yes, cancel order
                </Button>

                <Button
                  variant="secondary"
                  disabled={isCancelling}
                  onClick={() => setShowCancelConfirm(false)}
                >
                  Keep order
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              className="text-sm text-danger underline underline-offset-2 hover:opacity-80"
            >
              Cancel this order
            </button>
          )}
        </div>
      )}

      {/* Online order that is still unpaid */}
      {order.payment.method !== "cod" &&
        order.status === "pending" &&
        order.payment.status !== "paid" && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h3 className="font-semibold text-text-primary">
              Payment pending
            </h3>

            <p className="mt-1 text-sm text-text-secondary">
              Your order is saved but not paid yet. Pay{" "}
              {formatPrice(order.totalAmount)} online to confirm it.
            </p>

            {payError && (
              <p role="alert" className="mt-3 text-sm text-danger">
                {payError}
              </p>
            )}

            <Button
              className="mt-4"
              loading={isPaying}
              onClick={() => void handlePay()}
            >
              Pay now
            </Button>
          </div>
        )}

      {/* Paid, but the item sold out while paying */}
      {order.status === "cancelled" && order.payment.status === "paid" && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
          <h3 className="font-semibold text-danger">
            Order cancelled, refund on the way
          </h3>

          <p className="mt-1 text-sm text-text-secondary">
            Your payment was received, but an item sold out before we could
            confirm your order. We will refund {formatPrice(order.totalAmount)}{" "}
            to the account you paid from.
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Delivery address
          </h3>

          <div className="mt-3 space-y-1 text-sm text-text-primary">
            <p className="font-medium">{address.fullName}</p>
            <p>{address.phone}</p>
            <p>{address.street}</p>
            <p>
              Ward {address.ward}, {address.municipality}
            </p>
            <p>
              {address.district}, {address.province}
            </p>
            {address.landmark && (
              <p className="text-text-secondary">
                Landmark: {address.landmark}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Payment
          </h3>

          <div className="mt-3 space-y-1 text-sm text-text-primary">
            <p className="font-medium">
              {PAYMENT_METHOD_LABEL[order.payment.method]}
            </p>
            <p>{PAYMENT_STATUS_LABEL[order.payment.status]}</p>

            {order.payment.provider && (
              <p className="text-xs text-text-secondary">
                via{" "}
                {PAYMENT_PROVIDER_LABEL[order.payment.provider] ??
                  order.payment.provider}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-surface p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Items
        </h3>

        <ul className="mt-4 divide-y divide-border">
          {order.items.map((item) => (
            <li
              key={`${item.productId}-${item.variantSku}`}
              className="flex gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-background">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">{item.name}</p>

                <p className="text-xs text-text-secondary">
                  {Object.entries(item.attributes)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(" · ")}
                </p>

                <p className="text-xs text-text-secondary">
                  {formatPrice(item.price)} × {item.quantity}
                </p>

                {order.status === "delivered" && (
                  <Link
                    to={`${PATHS.product(item.productId)}#reviews`}
                    className="mt-1 inline-block text-xs font-medium text-primary hover:underline"
                  >
                    Write a review
                  </Link>
                )}
              </div>

              <p className="font-semibold text-text-primary">
                {formatPrice(item.lineTotal)}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-text-secondary">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-text-secondary">Shipping</span>
            <span>{formatPrice(order.shippingFee)}</span>
          </div>

          <div className="flex justify-between pt-2 text-base font-semibold">
            <span>Total</span>
            <span className="text-primary">
              {formatPrice(order.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
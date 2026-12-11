import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import Button from "../../components/ui/Button";
import { getMyOrder, getOrderError } from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "../../features/orders/constants";
import type { Order } from "../../features/orders/types/order.type";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

// Shows one order. Right after checkout it also shows a thank-you message.
export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();

  const justPlaced =
    (location.state as { justPlaced?: boolean } | null)?.justPlaced === true;

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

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
              : "We have received your order."}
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

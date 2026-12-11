import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import Button from "../../components/ui/Button";
import {
  getAdminOrder,
  markOrderRefunded,
  updateAdminOrderStatus,
} from "../../features/orders/api/adminOrder.api";
import { getOrderError } from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_PROVIDER_LABEL,
  PAYMENT_STATUS_LABEL,
} from "../../features/orders/constants";
import { needsRefund } from "../../features/orders/helpers";
import type {
  AdminOrder,
  OrderStatus,
} from "../../features/orders/types/order.type";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

// The one button that moves an order forward
const NEXT_STEP: Partial<
  Record<OrderStatus, { status: "processing" | "shipped" | "delivered"; label: string }>
> = {
  pending: { status: "processing", label: "Start processing" },
  processing: { status: "shipped", label: "Mark as shipped" },
  shipped: { status: "delivered", label: "Mark as delivered" },
};

export default function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [isWorking, setIsWorking] = useState(false);
  const [actionError, setActionError] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    const id = orderId;
    if (!id) return;

    let ignore = false;

    async function loadOrder(id: string) {
      try {
        const data = await getAdminOrder(id);
        if (!ignore) setOrder(data);
      } catch (err: unknown) {
        if (!ignore) setLoadError(getOrderError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadOrder(id);

    return () => {
      ignore = true;
    };
  }, [orderId]);

  // Run one admin action and show the updated order
  async function runAction(action: () => Promise<AdminOrder>) {
    setIsWorking(true);
    setActionError("");

    try {
      setOrder(await action());
      setShowCancelConfirm(false);
    } catch (err: unknown) {
      setActionError(getOrderError(err));
    }

    setIsWorking(false);
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
        Loading order...
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="space-y-4">
        <Link
          to={PATHS.adminOrders}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={16} />
          All orders
        </Link>

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {loadError || "Order not found."}
        </div>
      </div>
    );
  }

  const address = order.shippingAddress;
  const nextStep = NEXT_STEP[order.status];
  const canCancel = order.status === "pending" || order.status === "processing";

  // An online order must be paid before we start preparing it
  const waitingForPayment =
    order.status === "pending" &&
    order.payment.method !== "cod" &&
    order.payment.status !== "paid";

  const customerPaidOnline =
    order.payment.method !== "cod" && order.payment.status === "paid";

  return (
    <div className="space-y-6">
      <Link
        to={PATHS.adminOrders}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary"
      >
        <ArrowLeft size={16} />
        All orders
      </Link>

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {actionError}
        </div>
      )}

      {/* Refund needed */}
      {needsRefund(order) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-danger">Refund needed</h2>

          <p className="mt-1 text-sm text-text-secondary">
            This customer paid {formatPrice(order.totalAmount)} online, but
            the order was cancelled. Send the money back through the
            PayBridgeNP dashboard or your eSewa / Khalti merchant account
            (payment ID:{" "}
            <span className="font-mono">
              {order.payment.transactionId ?? "not recorded"}
            </span>
            ), then click the button below.
          </p>

          <Button
            className="mt-4"
            loading={isWorking}
            onClick={() => void runAction(() => markOrderRefunded(order._id))}
          >
            Mark as refunded
          </Button>
        </div>
      )}

      {/* Actions */}
      {(nextStep || canCancel) && (
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Update order
          </h2>

          {waitingForPayment && (
            <p className="mt-3 text-sm text-warning">
              Waiting for the customer's online payment. You can start
              processing once it is paid.
            </p>
          )}

          {order.status === "shipped" && order.payment.method === "cod" && (
            <p className="mt-3 text-sm text-text-secondary">
              Marking this as delivered also records the cash as collected.
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            {nextStep && (
              <Button
                loading={isWorking}
                disabled={waitingForPayment}
                onClick={() =>
                  void runAction(() =>
                    updateAdminOrderStatus(order._id, nextStep.status)
                  )
                }
              >
                {nextStep.label}
              </Button>
            )}

            {canCancel && !showCancelConfirm && (
              <Button
                variant="secondary"
                disabled={isWorking}
                onClick={() => setShowCancelConfirm(true)}
              >
                Cancel order
              </Button>
            )}
          </div>

          {showCancelConfirm && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-text-primary">
                Cancel this order?
              </p>

              <p className="mt-1 text-sm text-text-secondary">
                The items go back into stock.
                {customerPaidOnline &&
                  " The customer already paid online, so you will need to refund them afterwards."}
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                <Button
                  variant="danger"
                  size="sm"
                  loading={isWorking}
                  onClick={() =>
                    void runAction(() =>
                      updateAdminOrderStatus(order._id, "cancelled")
                    )
                  }
                >
                  Yes, cancel order
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isWorking}
                  onClick={() => setShowCancelConfirm(false)}
                >
                  Keep order
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Customer, address, payment */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Customer
          </h2>

          <div className="mt-3 space-y-1 text-sm text-text-primary">
            <p className="font-medium">{order.userId?.name ?? "Deleted user"}</p>
            <p className="text-text-secondary">{order.userId?.email}</p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Deliver to
          </h2>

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
              <p className="text-text-secondary">Landmark: {address.landmark}</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Payment
          </h2>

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

            {order.payment.transactionId && (
              <p className="break-all text-xs text-text-secondary">
                Payment ID: {order.payment.transactionId}
              </p>
            )}

            {order.payment.paidAt && (
              <p className="text-xs text-text-secondary">
                Paid {formatDate(order.payment.paidAt)}
              </p>
            )}

            {order.payment.refundedAt && (
              <p className="text-xs text-text-secondary">
                Refunded {formatDate(order.payment.refundedAt)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="rounded-xl border border-border bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Items
        </h2>

        <ul className="mt-4 divide-y divide-border">
          {order.items.map((item) => (
            <li
              key={`${item.productId}-${item.variantSku}`}
              className="flex gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-background">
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
                  SKU {item.variantSku}
                  {Object.entries(item.attributes).length > 0 &&
                    " · " +
                      Object.entries(item.attributes)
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
            <span className="text-primary">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

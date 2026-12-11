import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Package } from "lucide-react";

import Button from "../../components/ui/Button";
import { getMyOrders, getOrderError } from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import { PAYMENT_METHOD_LABEL } from "../../features/orders/constants";
import type { Order } from "../../features/orders/types/order.type";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        const data = await getMyOrders();
        if (!ignore) setOrders(data);
      } catch (err: unknown) {
        if (!ignore) setError(getOrderError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadOrders();

    return () => {
      ignore = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-text-secondary">Loading your orders...</p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-text-primary">
        My Orders
      </h1>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <Package size={42} className="mx-auto text-text-secondary" />

          <h2 className="mt-4 text-xl font-semibold text-text-primary">
            No orders yet
          </h2>

          <p className="mt-2 text-sm text-text-secondary">
            When you place an order, it will show up here.
          </p>

          <Link to={PATHS.products} className="mt-6 inline-block">
            <Button>Start shopping</Button>
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order._id}>
              <Link
                to={PATHS.order(order._id)}
                className="block rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-text-primary">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-xs text-text-secondary">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 text-sm">
                  <p className="text-text-secondary">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    items · {PAYMENT_METHOD_LABEL[order.payment.method]}
                  </p>

                  <p className="text-lg font-bold text-primary">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

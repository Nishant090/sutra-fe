import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { RefreshCw } from "lucide-react";

import Button from "../../components/ui/Button";
import {
  getAdminOrders,
  type AdminOrderFilter,
} from "../../features/orders/api/adminOrder.api";
import { getOrderError } from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "../../features/orders/constants";
import { needsRefund } from "../../features/orders/helpers";
import type {
  AdminOrder,
  Pagination,
} from "../../features/orders/types/order.type";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

const FILTERS: { value: AdminOrderFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "needs_refund", label: "Needs refund" },
];

export default function AdminOrdersPage() {
  // The dashboard links here with ?filter=pending, ?filter=needs_refund, ...
  const [searchParams] = useSearchParams();

  const [filter, setFilter] = useState<AdminOrderFilter>(
    () =>
      FILTERS.find((item) => item.value === searchParams.get("filter"))
        ?.value ?? "all"
  );
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load again whenever the tab, the page or the refresh button changes
  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        const data = await getAdminOrders({ filter, page });

        if (ignore) return;

        setOrders(data.orders);
        setPagination(data.pagination);
        setError("");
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
  }, [filter, page, reloadKey]);

  function handleFilterChange(next: AdminOrderFilter) {
    if (next === filter) return;

    setIsLoading(true);
    setPage(1);
    setFilter(next);
  }

  function handlePageChange(next: number) {
    setIsLoading(true);
    setPage(next);
  }

  function handleRefresh() {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Orders</h1>

          <p className="mt-1 text-sm text-text-secondary">
            Track orders and move them from pending to delivered.
          </p>
        </div>

        <Button
          variant="secondary"
          leftIcon={<RefreshCw size={16} />}
          onClick={handleRefresh}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => handleFilterChange(item.value)}
            className={[
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              filter === item.value
                ? "border-primary bg-primary-light font-medium text-primary"
                : "border-border bg-white text-text-secondary hover:bg-slate-50",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center">
          <h3 className="font-semibold text-text-primary">No orders found</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Orders in this view will show up here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-border bg-slate-50">
                <tr>
                  {["Order", "Customer", "Date", "Total", "Payment", "Status"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary"
                      >
                        {heading}
                      </th>
                    )
                  )}
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-text-secondary">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-text-primary">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-text-primary">
                        {order.userId?.name ?? "Deleted user"}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {order.userId?.email}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-text-primary">
                      {formatPrice(order.totalAmount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      <p className="text-text-primary">
                        {PAYMENT_METHOD_LABEL[order.payment.method]}
                      </p>

                      {needsRefund(order) ? (
                        <p className="text-xs font-semibold text-danger">
                          Needs refund
                        </p>
                      ) : (
                        <p className="text-xs text-text-secondary">
                          {PAYMENT_STATUS_LABEL[order.payment.status]}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        to={PATHS.adminOrder(order._id)}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pages */}
          {pagination && (
            <div className="flex items-center justify-between border-t border-border px-5 py-3 text-sm text-text-secondary">
              <span>
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {pagination.total} orders
              </span>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
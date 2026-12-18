import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

import Button from "../../components/ui/Button";
import { getDashboard } from "../../features/dashboard/api/dashboard.api";
import AttentionTile from "../../features/dashboard/components/AttentionTile";
import SalesChart from "../../features/dashboard/components/SalesChart";
import StatCard from "../../features/dashboard/components/StatCard";
import StatusBreakdown from "../../features/dashboard/components/StatusBreakdown";
import type { DashboardData } from "../../features/dashboard/types/dashboard.type";
import { getOrderError } from "../../features/orders/api/order.api";
import OrderStatusBadge from "../../features/orders/components/OrderStatusBadge";
import { PAYMENT_METHOD_LABEL } from "../../features/orders/constants";
import { formatDate, formatPrice } from "../../lib/format";
import { PATHS } from "../../routes/paths";

// Little heading used by every card on this page
function CardTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
      {children}
    </h2>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        const result = await getDashboard();

        if (ignore) return;

        setData(result);
        setError("");
      } catch (err: unknown) {
        if (!ignore) setError(getOrderError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function handleRefresh() {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>

          <p className="mt-1 text-sm text-text-secondary">
            {data
              ? `Updated ${formatDate(data.generatedAt)}`
              : "How your store is doing."}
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

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {!data ? (
        !error && (
          <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
            Loading dashboard...
          </div>
        )
      ) : (
        <>
          {/* Key numbers */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenue today"
              value={formatPrice(data.revenue.today)}
              hint="Paid orders, Nepal time"
              icon={<Wallet size={18} />}
            />

            <StatCard
              label="Revenue this month"
              value={formatPrice(data.revenue.month)}
              hint={`Average order ${formatPrice(data.revenue.averageOrderValue)}`}
              icon={<TrendingUp size={18} />}
            />

            <StatCard
              label="Orders this month"
              value={String(data.orders.month)}
              hint={`${data.orders.today} today`}
              icon={<ShoppingBag size={18} />}
            />

            <Link
              to={PATHS.adminCustomers}
              className="block transition-transform hover:-translate-y-0.5"
            >
              <StatCard
                label="Customers"
                value={String(data.customers)}
                hint="Registered accounts"
                icon={<Users size={18} />}
              />
            </Link>
          </div>

          {/* What needs doing */}
          <div>
            <CardTitle>Needs attention</CardTitle>

            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
              <AttentionTile
                label="Ready to process"
                count={data.attention.readyToProcess}
                to={`${PATHS.adminOrders}?filter=pending`}
                tone="warning"
              />

              <AttentionTile
                label="Awaiting online payment"
                count={data.attention.awaitingPayment}
                to={`${PATHS.adminOrders}?filter=pending`}
              />

              <AttentionTile
                label="To ship"
                count={data.attention.toShip}
                to={`${PATHS.adminOrders}?filter=processing`}
                tone="warning"
              />

              <AttentionTile
                label="In transit"
                count={data.attention.inTransit}
                to={`${PATHS.adminOrders}?filter=shipped`}
              />

              <AttentionTile
                label="Refunds needed"
                count={data.attention.needsRefund}
                to={`${PATHS.adminOrders}?filter=needs_refund`}
                tone="danger"
              />

              <AttentionTile
                label="Out of stock"
                count={data.attention.outOfStock}
                to={PATHS.adminProducts}
                tone="danger"
              />

              <AttentionTile
                label="Low stock"
                count={data.attention.lowStock}
                to={PATHS.adminProducts}
                tone="warning"
              />
            </div>
          </div>

          {/* Sales chart + status */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-white p-5 lg:col-span-2">
              <CardTitle>Revenue, last {data.salesByDay.length} days</CardTitle>

              <div className="mt-4">
                <SalesChart days={data.salesByDay} />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-5">
              <CardTitle>Orders by status</CardTitle>

              <div className="mt-4">
                <StatusBreakdown counts={data.statusCounts} />
              </div>
            </div>
          </div>

          {/* Recent orders + top sellers */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-white p-5">
              <div className="flex items-center justify-between">
                <CardTitle>Recent orders</CardTitle>

                <Link
                  to={PATHS.adminOrders}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              </div>

              {data.recentOrders.length === 0 ? (
                <p className="mt-4 text-sm text-text-secondary">
                  No orders yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {data.recentOrders.map((order) => (
                    <li key={order._id}>
                      <Link
                        to={PATHS.adminOrder(order._id)}
                        className="flex items-center justify-between gap-3 py-3 hover:opacity-80"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text-primary">
                            #{order._id.slice(-8).toUpperCase()} ·{" "}
                            {order.customerName}
                          </p>

                          <p className="text-xs text-text-secondary">
                            {formatDate(order.createdAt)} ·{" "}
                            {PAYMENT_METHOD_LABEL[order.paymentMethod]}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="text-sm font-semibold text-text-primary">
                            {formatPrice(order.totalAmount)}
                          </span>
                          <OrderStatusBadge status={order.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-white p-5">
              <CardTitle>Top sellers, last 30 days</CardTitle>

              {data.topProducts.length === 0 ? (
                <p className="mt-4 text-sm text-text-secondary">
                  No sales in the last 30 days.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {data.topProducts.map((product, index) => (
                    <li
                      key={product._id}
                      className="flex items-center gap-3 py-3"
                    >
                      <span className="w-5 text-sm font-semibold text-text-secondary">
                        {index + 1}
                      </span>

                      <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-background">
                        {product.imageUrl && (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {product.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {product.units} sold
                        </p>
                      </div>

                      <span className="text-sm font-semibold text-text-primary">
                        {formatPrice(product.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Low stock */}
          <div className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center justify-between">
              <CardTitle>Stock to refill</CardTitle>

              <Link
                to={PATHS.adminProducts}
                className="text-sm font-medium text-primary hover:underline"
              >
                Manage products
              </Link>
            </div>

            {data.lowStock.length === 0 ? (
              <p className="mt-4 text-sm text-text-secondary">
                Everything is well stocked.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {data.lowStock.map((item) => (
                  <li
                    key={item.sku}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text-primary">
                        {item.name}
                      </p>

                      <p className="text-xs text-text-secondary">
                        SKU {item.sku}
                        {Object.keys(item.attributes).length > 0 &&
                          " · " +
                            Object.entries(item.attributes)
                              .map(([key, value]) => `${key}: ${value}`)
                              .join(" · ")}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        item.quantity === 0
                          ? "bg-red-50 text-danger"
                          : "bg-amber-50 text-warning"
                      }`}
                    >
                      {item.quantity === 0
                        ? "Out of stock"
                        : `${item.quantity} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
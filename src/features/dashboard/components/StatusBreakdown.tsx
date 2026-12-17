import { Link } from "react-router";

import { ORDER_STATUS_LABEL } from "../../orders/constants";
import type { OrderStatus } from "../../orders/types/order.type";
import { PATHS } from "../../../routes/paths";

const ORDER: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const BAR_COLOR: Record<OrderStatus, string> = {
  pending: "bg-amber-500",
  processing: "bg-blue-500",
  shipped: "bg-indigo-500",
  delivered: "bg-green-600",
  cancelled: "bg-red-500",
};

// How many orders are in each status, as a bar per status
export default function StatusBreakdown({
  counts,
}: {
  counts: Record<OrderStatus, number>;
}) {
  const total = ORDER.reduce((sum, status) => sum + counts[status], 0);

  if (total === 0) {
    return <p className="text-sm text-text-secondary">No orders yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {ORDER.map((status) => (
        <li key={status}>
          <Link
            to={`${PATHS.adminOrders}?filter=${status}`}
            className="block hover:opacity-80"
          >
            <div className="flex justify-between text-sm">
              <span className="text-text-primary">
                {ORDER_STATUS_LABEL[status]}
              </span>
              <span className="font-medium text-text-primary">
                {counts[status]}
              </span>
            </div>

            <div className="mt-1.5 h-2 rounded-full bg-background">
              <div
                className={`h-2 rounded-full ${BAR_COLOR[status]}`}
                style={{ width: `${(counts[status] / total) * 100}%` }}
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
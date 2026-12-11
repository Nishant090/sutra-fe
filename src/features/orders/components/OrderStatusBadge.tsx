import { ORDER_STATUS_LABEL, ORDER_STATUS_STYLE } from "../constants.ts";
import type { OrderStatus } from "../types/order.type";

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLE[status]}`}
    >
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

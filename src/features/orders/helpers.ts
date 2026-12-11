import type { OrderPayment, OrderStatus } from "./types/order.type";

// An online order that was paid and then cancelled: the money must be
// sent back to the customer by the admin.
export function needsRefund(order: {
  status: OrderStatus;
  payment: OrderPayment;
}): boolean {
  return (
    order.status === "cancelled" &&
    order.payment.method !== "cod" &&
    order.payment.status === "paid"
  );
}

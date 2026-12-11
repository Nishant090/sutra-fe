import { api } from "../../../lib/axios";

import type {
  AdminOrder,
  AdminOrderResponse,
  AdminOrdersResponse,
  OrderStatus,
  Pagination,
} from "../types/order.type";

// Tabs on the admin orders page
export type AdminOrderFilter = "all" | OrderStatus | "needs_refund";

export async function getAdminOrders(params: {
  filter: AdminOrderFilter;
  page: number;
}): Promise<{ orders: AdminOrder[]; pagination: Pagination }> {
  const query: Record<string, string | number> = { page: params.page };

  if (params.filter === "needs_refund") {
    query.needsRefund = "true";
  } else if (params.filter !== "all") {
    query.status = params.filter;
  }

  const response = await api.get<AdminOrdersResponse>("/api/v1/admin/orders", {
    params: query,
  });

  return {
    orders: response.data.orders,
    pagination: response.data.pagination,
  };
}

export async function getAdminOrder(orderId: string): Promise<AdminOrder> {
  const response = await api.get<AdminOrderResponse>(
    `/api/v1/admin/orders/${orderId}`
  );

  return response.data.order;
}

// Move an order to its next status
export async function updateAdminOrderStatus(
  orderId: string,
  status: Exclude<OrderStatus, "pending">
): Promise<AdminOrder> {
  const response = await api.patch<AdminOrderResponse>(
    `/api/v1/admin/orders/${orderId}/status`,
    { status }
  );

  return response.data.order;
}

// Record that a cancelled, paid Khalti order was refunded
export async function markOrderRefunded(orderId: string): Promise<AdminOrder> {
  const response = await api.patch<AdminOrderResponse>(
    `/api/v1/admin/orders/${orderId}/refund`
  );

  return response.data.order;
}

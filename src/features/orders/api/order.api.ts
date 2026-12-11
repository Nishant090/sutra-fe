import axios from "axios";

import { api } from "../../../lib/axios";

import type {
  CreateOrderData,
  Order,
  OrderResponse,
  OrdersResponse,
  StartKhaltiResponse,
} from "../types/order.type";

// Place an order from the customer's cart
export async function createOrder(data: CreateOrderData): Promise<Order> {
  const response = await api.post<OrderResponse>("/api/v1/orders", data);

  return response.data.order;
}

// All orders of the logged-in customer
export async function getMyOrders(): Promise<Order[]> {
  const response = await api.get<OrdersResponse>("/api/v1/orders");

  return response.data.orders;
}

// One order of the logged-in customer
export async function getMyOrder(orderId: string): Promise<Order> {
  const response = await api.get<OrderResponse>(`/api/v1/orders/${orderId}`);

  return response.data.order;
}

// Cancel one of my orders (only works while it is still pending)
export async function cancelMyOrder(orderId: string): Promise<Order> {
  const response = await api.post<OrderResponse>(
    `/api/v1/orders/${orderId}/cancel`
  );

  return response.data.order;
}

// Ask the backend for a Khalti payment page for this order.
// paymentUrl is where we send the customer (null = already paid).
export async function startKhaltiPayment(
  orderId: string
): Promise<{ order: Order; paymentUrl: string | null }> {
  const response = await api.post<StartKhaltiResponse>(
    `/api/v1/orders/${orderId}/khalti/initiate`
  );

  return {
    order: response.data.order,
    paymentUrl: response.data.paymentUrl,
  };
}

// Ask the backend for an online payment page (eSewa, Khalti or Fonepay,
// through PayBridgeNP). paymentUrl is where we send the customer.
export async function startPaybridgePayment(
  orderId: string
): Promise<{ order: Order; paymentUrl: string | null }> {
  const response = await api.post<StartKhaltiResponse>(
    `/api/v1/orders/${orderId}/paybridge/initiate`
  );

  return {
    order: response.data.order,
    paymentUrl: response.data.paymentUrl,
  };
}

// After PayBridgeNP sends the customer back, the backend checks with
// PayBridgeNP whether the money really arrived.
export async function verifyPaybridgePayment(
  sessionId: string
): Promise<Order> {
  const response = await api.post<OrderResponse>(
    "/api/v1/orders/paybridge/verify",
    { sessionId }
  );

  return response.data.order;
}

// After Khalti sends the customer back, the backend checks with Khalti
// whether the money really arrived.
export async function verifyKhaltiPayment(pidx: string): Promise<Order> {
  const response = await api.post<OrderResponse>(
    "/api/v1/orders/khalti/verify",
    { pidx }
  );

  return response.data.order;
}

// Turn any error into a message we can show on screen
export function getOrderError(error: unknown): string {
  if (
    axios.isAxiosError<{
      message?: string;
      errors?: { field: string; message: string }[];
    }>(error)
  ) {
    const data = error.response?.data;

    // Validation errors from Zod: show every problem
    if (data?.errors?.length) {
      return data.errors.map((item) => item.message).join(". ");
    }

    return (
      data?.message ?? "Unable to reach the server. Please try again."
    );
  }

  return "An unexpected error occurred. Please try again.";
}

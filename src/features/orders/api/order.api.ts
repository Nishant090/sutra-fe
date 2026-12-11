import axios from "axios";

import { api } from "../../../lib/axios";

import type {
  CreateOrderData,
  Order,
  OrderResponse,
  OrdersResponse,
} from "../types/order.type.ts";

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

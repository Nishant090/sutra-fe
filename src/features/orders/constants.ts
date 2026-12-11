import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "./types/order.type";

// Shown on the checkout page only. The REAL fee is calculated by the
// backend (SHIPPING_FEE in backend/src/services/order.service.js).
// Keep both numbers the same.
export const SHIPPING_FEE = 100;

export const PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-warning",
  processing: "bg-blue-50 text-blue-800",
  shipped: "bg-indigo-50 text-indigo-800",
  delivered: "bg-green-50 text-success",
  cancelled: "bg-red-50 text-danger",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  khalti: "Khalti",
  paybridge: "Online payment",
};

// The wallet used for an online payment
export const PAYMENT_PROVIDER_LABEL: Record<string, string> = {
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "Not paid yet",
  initiated: "Payment in progress",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

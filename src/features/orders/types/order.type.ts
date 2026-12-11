export type PaymentMethod = "khalti" | "cod";

export type PaymentStatus = "pending" | "initiated" | "paid" | "failed";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  variantSku: string;
  attributes: Record<string, string>;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  municipality: string;
  ward: string;
  street: string;
  landmark: string;
}

export interface OrderPayment {
  method: PaymentMethod;
  status: PaymentStatus;
  pidx: string | null;
  transactionId: string | null;
  paidAt: string | null;
}

export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  currency: "NPR";
  status: OrderStatus;
  payment: OrderPayment;
  createdAt: string;
  updatedAt: string;
}

// What we send to POST /api/v1/orders
export interface CreateOrderData {
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
}

export interface OrderResponse {
  success: boolean;
  message: string;
  order: Order;
}

export interface StartKhaltiResponse {
  success: boolean;
  message: string;
  order: Order;
  // null when the payment was already received
  paymentUrl: string | null;
}

export interface OrdersResponse {
  success: boolean;
  message: string;
  orders: Order[];
}

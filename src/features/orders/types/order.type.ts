export type PaymentMethod = "khalti" | "paybridge" | "cod";

export type PaymentStatus =
  | "pending"
  | "initiated"
  | "paid"
  | "failed"
  | "refunded";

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
  sessionId: string | null;
  // The wallet the customer used (esewa, khalti, fonepay)
  provider: string | null;
  transactionId: string | null;
  paidAt: string | null;
  refundedAt: string | null;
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

// ----- Admin -----

// The customer details the backend adds to an order for admins
export interface OrderCustomer {
  _id: string;
  name: string;
  email: string;
}

// For admins, userId is replaced by the customer's name and email
// (null if that user was deleted).
export interface AdminOrder extends Omit<Order, "userId"> {
  userId: OrderCustomer | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminOrdersResponse {
  success: boolean;
  message: string;
  orders: AdminOrder[];
  pagination: Pagination;
}

export interface AdminOrderResponse {
  success: boolean;
  message: string;
  order: AdminOrder;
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

import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "../../orders/types/order.type";

// One day in the sales chart
export interface SalesDay {
  date: string; // "2026-12-11"
  revenue: number;
  orders: number;
}

export interface TopProduct {
  _id: string;
  name: string;
  imageUrl: string;
  units: number;
  revenue: number;
}

export interface LowStockItem {
  productId: string;
  name: string;
  sku: string;
  attributes: Record<string, string>;
  quantity: number;
}

export interface RecentOrder {
  _id: string;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface DashboardData {
  generatedAt: string;

  revenue: {
    today: number;
    month: number;
    averageOrderValue: number;
  };

  orders: {
    today: number;
    month: number;
  };

  customers: number;

  statusCounts: Record<OrderStatus, number>;

  attention: {
    readyToProcess: number;
    awaitingPayment: number;
    toShip: number;
    inTransit: number;
    needsRefund: number;
    outOfStock: number;
    lowStock: number;
  };

  salesByDay: SalesDay[];
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
  lowStock: LowStockItem[];
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  dashboard: DashboardData;
}

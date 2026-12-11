
export interface AddCartItemData {
  productId: string;
  variantSku: string;
  quantity: number;
}

export interface UpdateCartItemData {
  quantity: number;
}

export interface CartItem {
  productId: string;
  name: string;
  images: {
    imageUrl: string;
    imagePublicId: string;
  }[];
  variantSku: string;
  attributes: Record<string, string>;
  price: number;
  quantity: number;
  availableStock: number;
  lineTotal: number;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  currency: "NPR";
  updatedAt?: string;
}

export interface CartResponse {
  success: boolean;
  message: string;
  cart: Cart;
}

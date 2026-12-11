
import { api } from "../../../lib/axios";

import type {
  Cart,
  CartResponse,
  AddCartItemData,
  UpdateCartItemData,
} from "../types/cart.type";

// Get customer's cart
export async function getCart(): Promise<Cart> {
  const response = await api.get<CartResponse>(
    "/api/v1/cart"
  );

  return response.data.cart;
}

// Add product to cart
export async function addCartItem(
  data: AddCartItemData
): Promise<Cart> {
  const response = await api.post<CartResponse>(
    "/api/v1/cart/items",
    data
  );

  return response.data.cart;
}

// Update cart item quantity
export async function updateCartItem(
  productId: string,
  variantSku: string,
  data: UpdateCartItemData
): Promise<Cart> {
  const response = await api.patch<CartResponse>(
    `/api/v1/cart/items/${productId}/${encodeURIComponent(variantSku)}`,
    data
  );

  return response.data.cart;
}

// Remove cart item
export async function removeCartItem(
  productId: string,
  variantSku: string
): Promise<Cart> {
  const response = await api.delete<CartResponse>(
    `/api/v1/cart/items/${productId}/${encodeURIComponent(variantSku)}`
  );

  return response.data.cart;
}

// Clear entire cart
export async function clearCart(): Promise<Cart> {
  const response = await api.delete<CartResponse>(
    "/api/v1/cart"
  );

  return response.data.cart;
}

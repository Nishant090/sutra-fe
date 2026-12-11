
import { create } from "zustand";
import { devtools } from "zustand/middleware";

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../api/cart.api";

import type {
  Cart,
  AddCartItemData,
} from "../types/cart.type";

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;

  fetchCart: () => Promise<void>;

  addItem: (data: AddCartItemData) => Promise<void>;

  updateItem: (
    productId: string,
    variantSku: string,
    quantity: number
  ) => Promise<void>;

  removeItem: (
    productId: string,
    variantSku: string
  ) => Promise<void>;

  clearAll: () => Promise<void>;

  resetCart: () => void;
}

export const useCartStore = create<CartState>()(
  devtools(
    (set) => ({
      cart: null,
      isLoading: false,
      error: null,

      // Fetch cart from MongoDB through the backend
      fetchCart: async () => {
        set({ isLoading: true, error: null });

        try {
          const cart = await getCart();

          set({ cart });
        } catch (error) {
          set({
            error: "Unable to load your shopping bag.",
          });

          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Add product to cart
      addItem: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const cart = await addCartItem(data);

          set({ cart });
        } catch (error) {
          set({
            error: "Unable to add this product to your bag.",
          });

          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Update product quantity
      updateItem: async (productId, variantSku, quantity) => {
        set({ isLoading: true, error: null });

        try {
          const cart = await updateCartItem(
            productId,
            variantSku,
            { quantity }
          );

          set({ cart });
        } catch (error) {
          set({
            error: "Unable to update cart quantity.",
          });

          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Remove one product variant
      removeItem: async (productId, variantSku) => {
        set({ isLoading: true, error: null });

        try {
          const cart = await removeCartItem(
            productId,
            variantSku
          );

          set({ cart });
        } catch (error) {
          set({
            error: "Unable to remove this product.",
          });

          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Clear complete cart
      clearAll: async () => {
        set({ isLoading: true, error: null });

        try {
          const cart = await clearCart();

          set({ cart });
        } catch (error) {
          set({
            error: "Unable to clear your shopping bag.",
          });

          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Reset local state after logout
      resetCart: () => {
        set({
          cart: null,
          isLoading: false,
          error: null,
        });
      },
    }),
    { name: "CartStore" }
  )
);

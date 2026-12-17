export type ProductStatus = "active" | "inactive";

export interface ProductImage { imageUrl: string; imagePublicId: string; }
export interface ProductCategory { _id: string; name: string; }
export interface ProductVariant {
  _id?: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  quantity: number;
}
export interface Product {
  _id: string;
  name: string;
  description: string;
  categoryId: ProductCategory | string;
  brand: string;
  images: ProductImage[];
  variants: ProductVariant[];
  status: ProductStatus;
  // Kept up to date by the backend from customer reviews.
  // Older products may not have them yet, so treat missing as 0.
  ratingAverage?: number;
  ratingCount?: number;
  createdAt: string;
  updatedAt: string;
}
export interface CreateProductData {
  name: string; description?: string; categoryId: string; brand?: string;
  variants: ProductVariant[]; status?: ProductStatus; images?: File[];
}
export interface UpdateProductData {
  name?: string; description?: string; categoryId?: string; brand?: string;
  variants?: ProductVariant[]; status?: ProductStatus; images?: File[];
}
export interface ProductQuery {
  status?: ProductStatus; categoryId?: string; search?: string;
  sort?: "newest" | "price_asc" | "price_desc"; limit?: number;
}
export interface ProductResponse { success: boolean; message?: string; product: Product; }
export interface ProductsResponse { success: boolean; count: number; products: Product[]; }

export function getProductStock(product: Pick<Product, "variants">): number {
  return (product.variants ?? []).reduce((total, variant) => total + Number(variant.quantity || 0), 0);
}
export function getProductMinPrice(product: Pick<Product, "variants">): number {
  const prices = (product.variants ?? []).map((variant) => Number(variant.price)).filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : 0;
}
export function getProductMaxPrice(product: Pick<Product, "variants">): number {
  const prices = (product.variants ?? []).map((variant) => Number(variant.price)).filter(Number.isFinite);
  return prices.length ? Math.max(...prices) : 0;
}
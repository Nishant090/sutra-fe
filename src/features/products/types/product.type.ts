
export type ProductStatus = "active" | "inactive";

export interface ProductImage {
  imageUrl: string;
  imagePublicId: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  categoryId: ProductCategory | string;
  brand: string;
  price: number;
  quantity: number;
  images: ProductImage[];
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  description?: string;
  categoryId: string;
  brand?: string;
  price: number;
  quantity: number;
  status?: ProductStatus;
  images?: File[];
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  categoryId?: string;
  brand?: string;
  price?: number;
  quantity?: number;
  status?: ProductStatus;
  images?: File[];
}

// Filters for the product list (all optional)
export interface ProductQuery {
  status?: ProductStatus;
  categoryId?: string;
  search?: string;
  sort?: "newest" | "price_asc" | "price_desc";
  limit?: number;
}

export interface ProductResponse {
  success: boolean;
  message?: string;
  product: Product;
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  products: Product[];
}

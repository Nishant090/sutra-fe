
import { api } from "../../../lib/axios";

import type {
  Product,
  ProductQuery,
  ProductsResponse,
  ProductResponse,
  CreateProductData,
  UpdateProductData,
} from "../types/product.type";

// Get products (pass filters to narrow the list)
// Example: getProducts({ status: "active", sort: "newest", limit: 8 })
export async function getProducts(
  query: ProductQuery = {},
): Promise<Product[]> {
  const response = await api.get<ProductsResponse>(
    "/api/v1/products",
    { params: query },
  );

  return response.data.products;
}

// Get all products for admin (including inactive)
export async function getAdminProducts(
  query: ProductQuery = {},
): Promise<Product[]> {
  const response = await api.get<ProductsResponse>(
    "/api/v1/products/admin",
    { params: query },
  );

  return response.data.products;
}


// Get one product by ID
export async function getProductById(
  id: string,
): Promise<Product> {
  const response = await api.get<ProductResponse>(
    `/api/v1/products/${id}`,
  );

  return response.data.product;
}

// Convert product data into FormData
function createProductFormData(
  data: CreateProductData | UpdateProductData,
): FormData {
  const formData = new FormData();

  if (data.name !== undefined) {
    formData.append("name", data.name);
  }

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.categoryId !== undefined) {
    formData.append("categoryId", data.categoryId);
  }

  if (data.brand !== undefined) {
    formData.append("brand", data.brand);
  }

  if (data.variants !== undefined) {
    formData.append("variants", JSON.stringify(data.variants));
  }

  if (data.status !== undefined) {
    formData.append("status", data.status);
  }

  // Backend expects multiple files under the same "images" field.
  if (data.images?.length) {
    data.images.forEach((image) => {
      formData.append("images", image);
    });
  }

  return formData;
}

// Create a product
export async function createProduct(
  data: CreateProductData,
): Promise<Product> {
  const formData = createProductFormData(data);

  const response = await api.post<ProductResponse>(
    "/api/v1/products",
    formData,
  );

  return response.data.product;
}

// Update a product
export async function updateProduct(
  id: string,
  data: UpdateProductData,
): Promise<Product> {
  const formData = createProductFormData(data);

  const response = await api.patch<ProductResponse>(
    `/api/v1/products/${id}`,
    formData,
  );

  return response.data.product;
}

// Delete a product
export async function deleteProduct(
  id: string,
): Promise<void> {
  await api.delete(`/api/v1/products/${id}`);
}

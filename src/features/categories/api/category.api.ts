
import { api } from "../../../lib/axios";

import type {
  Category,
  CategoriesResponse,
  CategoryResponse,
  CreateCategoryData,
  UpdateCategoryData,
} from "../types/category.type";

// Get all categories
export async function getCategories(): Promise<Category[]> {
  const response = await api.get<CategoriesResponse>(
    "/api/v1/categories",
  );

  return response.data.categories;
}

// Get one category by ID
export async function getCategoryById(
  id: string,
): Promise<Category> {
  const response = await api.get<{
    success: boolean;
    category: Category;
  }>(`/api/v1/categories/${id}`);

  return response.data.category;
}

// Convert category data into FormData
function createCategoryFormData(
  data: CreateCategoryData | UpdateCategoryData,
): FormData {
  const formData = new FormData();

  if (data.name !== undefined) {
    formData.append("name", data.name);
  }

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.image) {
    formData.append("image", data.image);
  }

  return formData;
}

// Create a category
export async function createCategory(
  data: CreateCategoryData,
): Promise<Category> {
  const formData = createCategoryFormData(data);

  const response = await api.post<CategoryResponse>(
    "/api/v1/categories",
    formData,
  );

  return response.data.category;
}

// Update a category
export async function updateCategory(
  id: string,
  data: UpdateCategoryData,
): Promise<Category> {
  const formData = createCategoryFormData(data);

  const response = await api.patch<CategoryResponse>(
    `/api/v1/categories/${id}`,
    formData,
  );

  return response.data.category;
}

// Delete a category
export async function deleteCategory(
  id: string,
): Promise<void> {
  await api.delete(`/api/v1/categories/${id}`);
}

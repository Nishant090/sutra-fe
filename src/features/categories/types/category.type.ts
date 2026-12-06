
export interface Category {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryData {
  name: string;
  description?: string;
  image?: File;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
  image?: File;
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  category: Category;
}

export interface CategoriesResponse {
  success: boolean;
  count: number;
  categories: Category[];
}

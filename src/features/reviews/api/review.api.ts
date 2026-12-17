import axios from "axios";

import { api } from "../../../lib/axios";

import type {
  AdminReview,
  AdminReviewsResponse,
  MyReview,
  MyReviewStatus,
  Pagination,
  ProductReviewsResponse,
  PublicReview,
  ReviewInput,
  ReviewStatus,
  ReviewSummary,
} from "../types/review.type";

// ----- Customers -----

// Reviews of a product (anyone can read)
export async function getProductReviews(
  productId: string,
  page = 1
): Promise<{
  reviews: PublicReview[];
  summary: ReviewSummary;
  pagination: Pagination;
}> {
  const response = await api.get<ProductReviewsResponse>(
    `/api/v1/reviews/product/${productId}`,
    { params: { page } }
  );

  return {
    reviews: response.data.reviews,
    summary: response.data.summary,
    pagination: response.data.pagination,
  };
}

// Can I review this product? Do I already have a review?
export async function getMyReviewStatus(
  productId: string
): Promise<MyReviewStatus> {
  const response = await api.get<MyReviewStatus>(
    `/api/v1/reviews/product/${productId}/mine`
  );

  return {
    canReview: response.data.canReview,
    hasPurchased: response.data.hasPurchased,
    review: response.data.review,
  };
}

export async function createReview(
  productId: string,
  data: ReviewInput
): Promise<MyReview> {
  const response = await api.post<{ review: MyReview }>(
    `/api/v1/reviews/product/${productId}`,
    data
  );

  return response.data.review;
}

export async function updateReview(
  reviewId: string,
  data: Partial<ReviewInput>
): Promise<MyReview> {
  const response = await api.patch<{ review: MyReview }>(
    `/api/v1/reviews/${reviewId}`,
    data
  );

  return response.data.review;
}

export async function deleteReview(reviewId: string): Promise<void> {
  await api.delete(`/api/v1/reviews/${reviewId}`);
}

// ----- Admin -----

export async function getAdminReviews(params: {
  status?: ReviewStatus;
  page: number;
}): Promise<{ reviews: AdminReview[]; pagination: Pagination }> {
  const response = await api.get<AdminReviewsResponse>(
    "/api/v1/admin/reviews",
    { params }
  );

  return {
    reviews: response.data.reviews,
    pagination: response.data.pagination,
  };
}

export async function setReviewStatus(
  reviewId: string,
  status: ReviewStatus
): Promise<void> {
  await api.patch(`/api/v1/admin/reviews/${reviewId}/status`, { status });
}

// Turn any error into a message we can show on screen
export function getReviewError(error: unknown): string {
  if (
    axios.isAxiosError<{
      message?: string;
      errors?: { field: string; message: string }[];
    }>(error)
  ) {
    const data = error.response?.data;

    if (data?.errors?.length) {
      return data.errors.map((item) => item.message).join(". ");
    }

    return data?.message ?? "Unable to reach the server. Please try again.";
  }

  return "An unexpected error occurred. Please try again.";
}
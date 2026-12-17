export type ReviewStatus = "visible" | "hidden";

// Number of reviews for each star: { "1": 0, "2": 1, "3": 0, "4": 2, "5": 5 }
export type RatingDistribution = Record<string, number>;

export interface ReviewSummary {
  average: number;
  count: number;
  distribution: RatingDistribution;
}

// A review as everyone sees it
export interface PublicReview {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  authorName: string; // "Ram S."
  createdAt: string;
  updatedAt: string;
}

// The logged-in customer's own review
export interface MyReview {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MyReviewStatus {
  canReview: boolean; // may write a NEW review
  hasPurchased: boolean; // has a delivered order with this product
  review: MyReview | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// What the form sends
export interface ReviewInput {
  rating: number;
  title: string;
  comment: string;
}

export interface ProductReviewsResponse {
  success: boolean;
  reviews: PublicReview[];
  summary: ReviewSummary;
  pagination: Pagination;
}

// ----- Admin -----
export interface AdminReview {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  customer: { name: string; email: string } | null;
  product: { _id: string; name: string; imageUrl: string } | null;
}

export interface AdminReviewsResponse {
  success: boolean;
  reviews: AdminReview[];
  pagination: Pagination;
}
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import Button from "../../../components/ui/Button";
import { formatDate } from "../../../lib/format";
import { PATHS } from "../../../routes/paths";
import { useAuthStore } from "../../auth/store/auth.store";
import {
  createReview,
  deleteReview,
  getMyReviewStatus,
  getProductReviews,
  getReviewError,
  updateReview,
} from "../api/review.api";
import type {
  MyReviewStatus,
  Pagination,
  PublicReview,
  ReviewInput,
  ReviewSummary,
} from "../types/review.type";
import ReviewForm from "./ReviewForm";
import StarRating from "./StarRating";

interface ReviewsSectionProps {
  productId: string;
  // Tells the product page the new average, so the stars at the top update
  onSummaryChange?: (summary: ReviewSummary) => void;
}

export default function ReviewsSection({
  productId,
  onSummaryChange,
}: ReviewsSectionProps) {
  const user = useAuthStore((state) => state.user);

  const sectionRef = useRef<HTMLElement>(null);

  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [myStatus, setMyStatus] = useState<MyReviewStatus | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [showForm, setShowForm] = useState(false); // write or edit form
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const userId = user?.id;

  // Load page 1 of the reviews (and the customer's own status).
  // Runs again after the customer writes, edits or deletes a review.
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [list, mine] = await Promise.all([
          getProductReviews(productId, 1),
          userId ? getMyReviewStatus(productId) : Promise.resolve(null),
        ]);

        if (ignore) return;

        setReviews(list.reviews);
        setSummary(list.summary);
        setPagination(list.pagination);
        setMyStatus(mine);
        setError("");

        onSummaryChange?.(list.summary);
      } catch (err: unknown) {
        if (!ignore) setError(getReviewError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void load();

    return () => {
      ignore = true;
    };
  }, [productId, userId, reloadKey, onSummaryChange]);

  // Links like /products/123#reviews jump straight here
  useEffect(() => {
    if (window.location.hash === "#reviews") {
      sectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  async function handleLoadMore() {
    if (!pagination) return;

    setIsLoadingMore(true);

    try {
      const next = await getProductReviews(productId, pagination.page + 1);

      setReviews((current) => [...current, ...next.reviews]);
      setPagination(next.pagination);
    } catch (err: unknown) {
      setError(getReviewError(err));
    }

    setIsLoadingMore(false);
  }

  function reload() {
    setReloadKey((key) => key + 1);
  }

  async function handleCreate(data: ReviewInput) {
    await createReview(productId, data);

    setShowForm(false);
    reload();
  }

  async function handleUpdate(data: ReviewInput) {
    if (!myStatus?.review) return;

    await updateReview(myStatus.review._id, data);

    setShowForm(false);
    reload();
  }

  async function handleDelete() {
    if (!myStatus?.review) return;

    setIsDeleting(true);
    setActionError("");

    try {
      await deleteReview(myStatus.review._id);

      setShowDeleteConfirm(false);
      reload();
    } catch (err: unknown) {
      setActionError(getReviewError(err));
    }

    setIsDeleting(false);
  }

  const myReview = myStatus?.review ?? null;

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="mt-16 scroll-mt-24 border-t border-border pt-12"
    >
      <h2 className="font-display text-2xl font-semibold text-text-primary">
        Customer reviews
      </h2>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-text-secondary">Loading reviews...</p>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          {/* Left: summary + write a review */}
          <div className="space-y-6">
            {summary && summary.count > 0 ? (
              <div>
                <div className="flex items-end gap-3">
                  <span className="text-5xl font-bold text-text-primary">
                    {summary.average.toFixed(1)}
                  </span>

                  <div className="pb-1">
                    <StarRating value={summary.average} size={18} />

                    <p className="mt-1 text-sm text-text-secondary">
                      {summary.count}{" "}
                      {summary.count === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = summary.distribution[String(star)] ?? 0;

                    return (
                      <li
                        key={star}
                        className="flex items-center gap-3 text-sm text-text-secondary"
                      >
                        <span className="w-10 shrink-0">{star} star</span>

                        <div className="h-2 flex-1 rounded-full bg-background">
                          <div
                            className="h-2 rounded-full bg-amber-500"
                            style={{
                              width: `${(count / summary.count) * 100}%`,
                            }}
                          />
                        </div>

                        <span className="w-6 shrink-0 text-right">{count}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-text-secondary">
                No reviews yet. Be the first to share your thoughts.
              </p>
            )}

            {/* Write / manage my review */}
            <div className="rounded-xl border border-border bg-surface p-5">
              {!user ? (
                <>
                  <h3 className="font-semibold text-text-primary">
                    Bought this product?
                  </h3>

                  <p className="mt-1 text-sm text-text-secondary">
                    Log in to share your review.
                  </p>

                  <Link to={PATHS.login} className="mt-4 inline-block">
                    <Button variant="secondary">Log in</Button>
                  </Link>
                </>
              ) : myReview ? (
                <>
                  <h3 className="font-semibold text-text-primary">
                    Your review
                  </h3>

                  {myReview.status === "hidden" && (
                    <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-warning">
                      Our team has hidden this review, so other customers can't
                      see it.
                    </p>
                  )}

                  {showForm ? (
                    <div className="mt-4">
                      <ReviewForm
                        initial={{
                          rating: myReview.rating,
                          title: myReview.title,
                          comment: myReview.comment,
                        }}
                        submitLabel="Save changes"
                        onSubmit={handleUpdate}
                        onCancel={() => setShowForm(false)}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="mt-3">
                        <StarRating value={myReview.rating} />

                        {myReview.title && (
                          <p className="mt-2 text-sm font-medium text-text-primary">
                            {myReview.title}
                          </p>
                        )}

                        {myReview.comment && (
                          <p className="mt-1 whitespace-pre-line text-sm text-text-secondary">
                            {myReview.comment}
                          </p>
                        )}
                      </div>

                      {actionError && (
                        <p role="alert" className="mt-3 text-sm text-danger">
                          {actionError}
                        </p>
                      )}

                      {showDeleteConfirm ? (
                        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                          <p className="text-sm text-text-primary">
                            Delete your review?
                          </p>

                          <div className="mt-3 flex gap-3">
                            <Button
                              size="sm"
                              variant="danger"
                              loading={isDeleting}
                              onClick={() => void handleDelete()}
                            >
                              Yes, delete
                            </Button>

                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={isDeleting}
                              onClick={() => setShowDeleteConfirm(false)}
                            >
                              Keep
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 flex gap-3">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setShowForm(true)}
                          >
                            Edit
                          </Button>

                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setShowDeleteConfirm(true)}
                          >
                            Delete
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : myStatus?.canReview ? (
                showForm ? (
                  <ReviewForm
                    submitLabel="Post review"
                    onSubmit={handleCreate}
                    onCancel={() => setShowForm(false)}
                  />
                ) : (
                  <>
                    <h3 className="font-semibold text-text-primary">
                      Share your thoughts
                    </h3>

                    <p className="mt-1 text-sm text-text-secondary">
                      You received this product, so you can review it.
                    </p>

                    <Button className="mt-4" onClick={() => setShowForm(true)}>
                      Write a review
                    </Button>
                  </>
                )
              ) : (
                <>
                  <h3 className="font-semibold text-text-primary">
                    Write a review
                  </h3>

                  <p className="mt-1 text-sm text-text-secondary">
                    Only customers who have received this product can review it.
                    Once your order is delivered, you can come back and rate it.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Right: the reviews */}
          <div className="lg:col-span-2">
            {reviews.length === 0 ? (
              <p className="text-sm text-text-secondary">
                Reviews from customers will show up here.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {reviews.map((review) => (
                    <li key={review._id} className="py-6 first:pt-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StarRating value={review.rating} />

                        {review.title && (
                          <h3 className="font-semibold text-text-primary">
                            {review.title}
                          </h3>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-text-secondary">
                        {review.authorName} · {formatDate(review.createdAt)}
                        <span className="ml-2 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-success">
                          Verified buyer
                        </span>
                      </p>

                      {review.comment && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-primary">
                          {review.comment}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>

                {pagination && pagination.page < pagination.totalPages && (
                  <Button
                    className="mt-4"
                    variant="secondary"
                    loading={isLoadingMore}
                    onClick={() => void handleLoadMore()}
                  >
                    Load more reviews
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
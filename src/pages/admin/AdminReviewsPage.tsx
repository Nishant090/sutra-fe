import { useEffect, useState } from "react";
import { Link } from "react-router";
import { RefreshCw } from "lucide-react";

import Button from "../../components/ui/Button";
import {
  getAdminReviews,
  getReviewError,
  setReviewStatus,
} from "../../features/reviews/api/review.api";
import StarRating from "../../features/reviews/components/StarRating";
import type {
  AdminReview,
  Pagination,
  ReviewStatus,
} from "../../features/reviews/types/review.type";
import { formatDate } from "../../lib/format";
import { PATHS } from "../../routes/paths";

type Filter = "all" | ReviewStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "visible", label: "Visible" },
  { value: "hidden", label: "Hidden" },
];

export default function AdminReviewsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // The review being hidden or shown right now
  const [workingId, setWorkingId] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadReviews() {
      try {
        const data = await getAdminReviews({
          status: filter === "all" ? undefined : filter,
          page,
        });

        if (ignore) return;

        setReviews(data.reviews);
        setPagination(data.pagination);
        setError("");
      } catch (err: unknown) {
        if (!ignore) setError(getReviewError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadReviews();

    return () => {
      ignore = true;
    };
  }, [filter, page, reloadKey]);

  function handleFilterChange(next: Filter) {
    if (next === filter) return;

    setIsLoading(true);
    setPage(1);
    setFilter(next);
  }

  function handlePageChange(next: number) {
    setIsLoading(true);
    setPage(next);
  }

  function handleRefresh() {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  async function handleToggle(review: AdminReview) {
    setWorkingId(review._id);
    setError("");

    try {
      await setReviewStatus(
        review._id,
        review.status === "visible" ? "hidden" : "visible"
      );

      handleRefresh();
    } catch (err: unknown) {
      setError(getReviewError(err));
    }

    setWorkingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Reviews</h1>

          <p className="mt-1 text-sm text-text-secondary">
            Hide reviews that are abusive or spam. Hidden reviews are removed
            from the product page and from its star rating.
          </p>
        </div>

        <Button
          variant="secondary"
          leftIcon={<RefreshCw size={16} />}
          onClick={handleRefresh}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => handleFilterChange(item.value)}
            className={[
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              filter === item.value
                ? "border-primary bg-primary-light font-medium text-primary"
                : "border-border bg-white text-text-secondary hover:bg-slate-50",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center">
          <h3 className="font-semibold text-text-primary">No reviews found</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Customer reviews will show up here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review._id} className="flex gap-4 p-5">
                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-background">
                  {review.product?.imageUrl && (
                    <img
                      src={review.product.imageUrl}
                      alt={review.product.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StarRating value={review.rating} />

                    {review.product ? (
                      <Link
                        to={PATHS.product(review.product._id)}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {review.product.name}
                      </Link>
                    ) : (
                      <span className="text-sm text-text-secondary">
                        Deleted product
                      </span>
                    )}

                    {review.status === "hidden" && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-warning">
                        Hidden
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-text-secondary">
                    {review.customer?.name ?? "Deleted user"}
                    {review.customer && ` (${review.customer.email})`} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>

                  {review.title && (
                    <p className="mt-2 text-sm font-semibold text-text-primary">
                      {review.title}
                    </p>
                  )}

                  {review.comment && (
                    <p className="mt-1 whitespace-pre-line text-sm text-text-secondary">
                      {review.comment}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={workingId === review._id}
                    disabled={workingId !== null}
                    onClick={() => void handleToggle(review)}
                  >
                    {review.status === "visible" ? "Hide" : "Show"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {pagination && (
            <div className="flex items-center justify-between border-t border-border px-5 py-3 text-sm text-text-secondary">
              <span>
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {pagination.total} reviews
              </span>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
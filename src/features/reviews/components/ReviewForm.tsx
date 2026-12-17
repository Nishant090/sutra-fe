import { useState } from "react";

import Button from "../../../components/ui/Button";
import { getReviewError } from "../api/review.api";
import type { ReviewInput } from "../types/review.type";
import StarInput from "./StarInput";

interface ReviewFormProps {
  initial?: ReviewInput; // when editing
  submitLabel: string;
  onSubmit: (data: ReviewInput) => Promise<void>;
  onCancel: () => void;
}

const MAX_COMMENT = 1000;

const fieldClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100";

export default function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (rating === 0) {
      setError("Please choose a star rating.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await onSubmit({ rating, title: title.trim(), comment: comment.trim() });
      // The parent closes the form when it is done
    } catch (err: unknown) {
      setError(getReviewError(err));
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      noValidate
      className="space-y-4 rounded-xl border border-border bg-white p-5"
    >
      <div>
        <p className="mb-2 text-sm font-medium text-text-primary">
          Your rating <span className="text-danger">*</span>
        </p>

        <StarInput value={rating} onChange={setRating} disabled={isSaving} />
      </div>

      <div>
        <label
          htmlFor="review-title"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Title (optional)
        </label>

        <input
          id="review-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={80}
          disabled={isSaving}
          placeholder="Sum it up in a few words"
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Your review (optional)
        </label>

        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={MAX_COMMENT}
          rows={4}
          disabled={isSaving}
          placeholder="How is the fit, fabric and quality?"
          className={fieldClass}
        />

        <p className="mt-1 text-right text-xs text-text-secondary">
          {comment.length}/{MAX_COMMENT}
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={isSaving}>
          {submitLabel}
        </Button>

        <Button
          type="button"
          variant="secondary"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
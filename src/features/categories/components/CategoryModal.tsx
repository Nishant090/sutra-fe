
import { useEffect, useState } from "react";
import { X, ImagePlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/form/Input";
import FormField from "../../../components/ui/form/FormField";

import {
  categorySchema,
  type CategoryFormValues,
} from "../schemas/category.schema";

import {
  createCategory,
  updateCategory,
} from "../api/category.api";

import type { Category } from "../types/category.type";

interface CategoryModalProps {
  mode: "create" | "edit";
  category?: Category;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export default function CategoryModal({
  mode,
  category,
  onClose,
  onSaved,
}: CategoryModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
    },
  });

  const selectedImage = watch("image")?.[0];

  useEffect(() => {
    if (selectedImage) {
      const objectUrl = URL.createObjectURL(selectedImage);
      setImagePreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    setImagePreview(category?.imageUrl ?? "");
  }, [selectedImage, category]);

  async function onSubmit(values: CategoryFormValues) {
    try {
      setSubmitting(true);
      setServerError("");

      const data = {
        name: values.name,
        description: values.description,
        image: selectedImage,
      };

      if (mode === "edit" && category) {
        await updateCategory(category._id, data);
      } else {
        await createCategory(data);
      }

      await onSaved();
      reset();
      onClose();
    } catch (error) {
      console.error("Failed to save category:", error);
      setServerError(
        `Unable to ${mode === "edit" ? "update" : "create"} category. Please try again.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2
              id="category-modal-title"
              className="text-lg font-semibold text-text-primary"
            >
              {mode === "edit" ? "Edit Category" : "Add Category"}
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              {mode === "edit"
                ? "Update your category details."
                : "Add a new category to your store."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
          <Input
            label="Category Name"
            name="name"
            placeholder="e.g. Men's Clothing"
            required
            {...register("name")}
            error={errors.name?.message}
          />

          <FormField
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
            hint="Maximum 500 characters."
          >
            <textarea
              id="description"
              rows={4}
              placeholder="Describe this category..."
              {...register("description")}
              className={[
                "w-full resize-none rounded-lg border bg-white px-3 py-2.5",
                "text-sm text-text-primary placeholder:text-slate-400",
                "border-border transition-colors",
                "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
                errors.description ? "border-danger" : "",
              ].join(" ")}
            />
          </FormField>

          <FormField
            label="Category Image"
            htmlFor="image"
            error={errors.image?.message}
            hint="JPEG, PNG or WebP. Maximum file size: 5 MB."
          >
            <input
              id="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              {...register("image")}
              className="w-full text-sm text-text-secondary file:mr-4 file:rounded-lg file:border-0 file:bg-primary-light file:px-4 file:py-2 file:font-medium file:text-primary hover:file:cursor-pointer"
            />
          </FormField>

          {imagePreview && (
            <div className="relative w-fit">
              <img
                src={imagePreview}
                alt="Category preview"
                className="size-28 rounded-xl border border-border object-cover"
              />
              <span className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow">
                <ImagePlus size={15} className="text-primary" />
              </span>
            </div>
          )}

          {serverError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {serverError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>

            <Button type="submit" loading={submitting}>
              {mode === "edit" ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

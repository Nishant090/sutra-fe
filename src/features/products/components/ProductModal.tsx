
import { useEffect, useState } from "react";
import { X, ImagePlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/form/Input";
import FormField from "../../../components/ui/form/FormField";

import {
  productSchema,
  type ProductFormValues,
} from "../schemas/product.schema";

import {
  createProduct,
  updateProduct,
} from "../api/product.api";

import { getCategories } from "../../categories/api/category.api";

import type { Product } from "../types/product.type";
import type { Category } from "../../categories/types/category.type";

interface ProductModalProps {
  mode: "create" | "edit";
  product?: Product;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export default function ProductModal({
  mode,
  product,
  onClose,
  onSaved,
}: ProductModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      categoryId:
        typeof product?.categoryId === "string"
          ? product.categoryId
          : product?.categoryId?._id ?? "",
      brand: product?.brand ?? "",
      price: product?.price ?? 0,
      quantity: product?.quantity ?? 0,
      status: product?.status ?? "active",
    },
  });

  const selectedImages = watch("images");

  // Load categories
  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        setCategoryError("");

        const data = await getCategories();

        if (isMounted) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);

        if (isMounted) {
          setCategoryError("Unable to load categories. Please try again.");
        }
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Generate previews for newly selected images
  useEffect(() => {
    if (!selectedImages?.length) {
      setImagePreviews([]);
      return;
    }

    const objectUrls = Array.from(selectedImages).map((file) =>
      URL.createObjectURL(file),
    );

    setImagePreviews(objectUrls);

    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  async function onSubmit(values: ProductFormValues) {
    try {
      setSubmitting(true);
      setServerError("");

      const data = {
        name: values.name,
        description: values.description,
        categoryId: values.categoryId,
        brand: values.brand,
        price: values.price,
        quantity: values.quantity,
        status: values.status,
        images: values.images
          ? Array.from(values.images)
          : [],
      };

      if (mode === "edit" && product) {
        await updateProduct(product._id, data);
      } else {
        await createProduct(data);
      }

      await onSaved();
      reset();
      onClose();
    } catch (error) {
      console.error("Failed to save product:", error);

      setServerError(
        `Unable to ${mode === "edit" ? "update" : "create"} product. Please try again.`,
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
        aria-labelledby="product-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2
              id="product-modal-title"
              className="text-lg font-semibold text-text-primary"
            >
              {mode === "edit" ? "Edit Product" : "Add Product"}
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              {mode === "edit"
                ? "Update your product details."
                : "Add a new product to your store."}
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

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
          {/* Product name */}
          <Input
            label="Product Name"
            name="name"
            placeholder="e.g. Classic Cotton T-Shirt"
            required
            {...register("name")}
            error={errors.name?.message}
          />

          {/* Brand */}
          <Input
            label="Brand"
            name="brand"
            placeholder="e.g. Sutra"
            {...register("brand")}
            error={errors.brand?.message}
          />

          {/* Description */}
          <FormField
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
            hint="Maximum 500 characters."
          >
            <textarea
              id="description"
              rows={4}
              placeholder="Describe this product..."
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

          {/* Category */}
          <FormField
            label="Category"
            htmlFor="categoryId"
            error={errors.categoryId?.message || categoryError}
          >
            <select
              id="categoryId"
              {...register("categoryId")}
              className={[
                "w-full rounded-lg border bg-white px-3 py-2.5",
                "text-sm text-text-primary border-border",
                "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
              ].join(" ")}
            >
              <option value="">Select a category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>

          {/* Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              {...register("price", { valueAsNumber: true })}
              error={errors.price?.message}
            />

            {/* Quantity */}
            <Input
              label="Stock Quantity"
              name="quantity"
              type="number"
              min="0"
              step="1"
              required
              {...register("quantity", { valueAsNumber: true })}
              error={errors.quantity?.message}
            />
          </div>

          {/* Status */}
          <FormField
            label="Status"
            htmlFor="status"
            error={errors.status?.message}
          >
            <select
              id="status"
              {...register("status")}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </FormField>

          {/* Existing images */}
          {mode === "edit" && product?.images?.length ? (
            <FormField
              label="Current Product Images"
              hint="These images will remain unless you select replacement images below."
            >
              <div className="flex flex-wrap gap-3">
                {product.images.map((image, index) => (
                  <img
                    key={image.imagePublicId || index}
                    src={image.imageUrl}
                    alt={`Product ${index + 1}`}
                    className="size-24 rounded-xl border border-border object-cover"
                  />
                ))}
              </div>
            </FormField>
          ) : null}

          {/* Image upload */}
          <FormField
            label="Product Images"
            htmlFor="images"
            error={errors.images?.message}
            hint="JPEG, PNG or WebP. Maximum 10 images, 5 MB each."
          >
            <label
              htmlFor="images"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 text-center transition hover:border-primary hover:bg-primary-light/30"
            >
              <ImagePlus size={26} className="text-primary" />

              <span className="mt-2 text-sm font-medium text-text-primary">
                Click to upload product images
              </span>

              <span className="mt-1 text-xs text-text-secondary">
                Select multiple images
              </span>
            </label>

            <input
              id="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              {...register("images")}
              className="hidden"
            />

            {/* New image previews */}
            {imagePreviews.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-text-primary">
                  Selected Images
                </p>

                <div className="flex flex-wrap gap-3">
                  {imagePreviews.map((preview, index) => (
                    <div key={preview} className="relative">
                      <img
                        src={preview}
                        alt={`Selected product ${index + 1}`}
                        className="size-24 rounded-xl border border-border object-cover"
                      />

                      <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-white">
                        {index + 1}
                      </span>
                    </div>
                  ))}
                </div>

                {mode === "edit" && (
                  <p className="text-xs text-amber-700">
                    Saving these images replaces the current product gallery.
                  </p>
                )}
              </div>
            )}
          </FormField>

          {/* Server error */}
          {serverError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {serverError}
            </p>
          )}

          {/* Footer */}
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
              {mode === "edit" ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

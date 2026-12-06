
import { z } from "zod";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(80, "Product name cannot exceed 80 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters"),

  categoryId: z
    .string()
    .min(1, "Please select a category"),

  brand: z
    .string()
    .trim(),

  price: z
    .coerce
    .number()
    .min(0, "Price cannot be negative"),

  quantity: z
    .coerce
    .number()
    .int("Quantity must be an integer")
    .min(0, "Quantity cannot be negative"),

  status: z.enum(["active", "inactive"]),

  images: z
    .custom<FileList>()
    .optional()
    .refine(
      (files) => !files || files.length <= MAX_IMAGES,
      `You can upload a maximum of ${MAX_IMAGES} images`,
    )
    .refine(
      (files) =>
        !files ||
        Array.from(files).every(
          (file) => file.size <= MAX_IMAGE_SIZE,
        ),
      "Each image must be 5 MB or smaller",
    )
    .refine(
      (files) =>
        !files ||
        Array.from(files).every(
          (file) => allowedImageTypes.includes(file.type),
        ),
      "Only JPEG, PNG, and WebP images are allowed",
    ),
});

export type ProductFormValues = z.infer<typeof productSchema>;

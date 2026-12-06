import { z } from "zod";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(80, "Category name cannot exceed 80 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters"),

  image: z
    .custom<FileList>()
    .optional()
    .refine(
      (files) =>
        !files || files.length === 0 || files[0].size <= MAX_IMAGE_SIZE,
      "Image must be 5 MB or smaller",
    )
    .refine(
      (files) =>
        !files ||
        files.length === 0 ||
        allowedImageTypes.includes(files[0].type),
      "Only JPEG, PNG, and WebP images are allowed",
    ),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
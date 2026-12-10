import { z } from "zod";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 10;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

const variantSchema = z.object({
  sku: z.string().trim().toUpperCase().min(1, "SKU is required").max(50, "SKU cannot exceed 50 characters").regex(/^[A-Z0-9_-]+$/, "Use letters, numbers, hyphens and underscores only"),
  attributes: z.record(z.string(), z.string()).refine((value) => Object.keys(value).length > 0, "Add at least one attribute").refine((value) => Object.entries(value).every(([key, item]) => key.trim() && item.trim()), "Attribute names and values cannot be empty"),
  price: z.coerce.number().finite().min(0, "Price cannot be negative"),
  quantity: z.coerce.number().int("Quantity must be an integer").min(0, "Quantity cannot be negative"),
});

const variantsSchema = z.array(variantSchema).min(1, "Add at least one variant").superRefine((variants, ctx) => {
  const skus = new Set<string>();
  const combinations = new Set<string>();
  variants.forEach((variant, index) => {
    if (skus.has(variant.sku)) ctx.addIssue({ code: "custom", message: "Duplicate SKU", path: [index, "sku"] });
    skus.add(variant.sku);
    const combination = JSON.stringify(Object.entries(variant.attributes).map(([key, value]) => [key.trim().toLowerCase(), value.trim().toLowerCase()]).sort(([a], [b]) => String(a).localeCompare(String(b))));
    if (combinations.has(combination)) ctx.addIssue({ code: "custom", message: "Duplicate attribute combination", path: [index, "attributes"] });
    combinations.add(combination);
  });
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(80),
  description: z.string().trim().max(500),
  categoryId: z.string().min(1, "Please select a category").regex(/^[0-9a-fA-F]{24}$/, "Please select a valid category"),
  brand: z.string().trim(),
  variants: variantsSchema,
  status: z.enum(["active", "inactive"]),
  images: z.custom<FileList>().optional()
    .refine((files) => !files || files.length <= MAX_IMAGES, `Maximum ${MAX_IMAGES} images`)
    .refine((files) => !files || Array.from(files).every((file) => file.size <= MAX_IMAGE_SIZE), "Each image must be 5 MB or smaller")
    .refine((files) => !files || Array.from(files).every((file) => allowedImageTypes.includes(file.type)), "Only JPEG, PNG, and WebP images are allowed"),
});
export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormValues = z.output<typeof productSchema>;

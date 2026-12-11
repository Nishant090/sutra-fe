import { z } from "zod";

// Same rules as the backend (backend/src/schemas/order.schema.js),
// so mistakes are caught before the request is sent.
export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(100, "Full name is too long"),

  phone: z
    .string()
    .trim()
    .regex(/^9[6-8]\d{8}$/, "Enter a valid 10-digit mobile number"),

  province: z.string().trim().min(1, "Select your province"),

  district: z.string().trim().min(1, "District is required"),

  municipality: z.string().trim().min(1, "Municipality is required"),

  ward: z
    .string()
    .trim()
    .regex(/^([1-9]|[12]\d|3[0-5])$/, "Ward must be a number from 1 to 35"),

  street: z
    .string()
    .trim()
    .min(1, "Street address is required")
    .max(200, "Street address is too long"),

  landmark: z.string().trim().max(200, "Landmark is too long"),

  paymentMethod: z.enum(["khalti", "paybridge", "cod"]),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

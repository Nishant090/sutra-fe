import { z } from "zod";

import { checkoutSchema } from "../../orders/schemas/order.schema";

// A saved address uses the same rules as the checkout address
// (name, Nepali phone, province ... landmark), plus a nickname.
export const addressSchema = checkoutSchema
  .omit({ paymentMethod: true })
  .extend({
    label: z.string().trim().max(30, "Label is too long (30 characters)"),
    isDefault: z.boolean(),
  });

export type AddressFormValues = z.infer<typeof addressSchema>;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),

    newPassword: z
      .string()
      .min(8, "New password must contain at least 8 characters")
      .max(72, "New password is too long"),

    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type PasswordFormValues = z.infer<typeof passwordSchema>;
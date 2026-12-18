import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/form/Input";
import { changePassword, getAccountError } from "../api/account.api";
import {
  passwordSchema,
  type PasswordFormValues,
} from "../schemas/account.schema";

export default function PasswordSection() {
  const [serverError, setServerError] = useState("");
  const [isChanged, setIsChanged] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: PasswordFormValues) => {
    setServerError("");
    setIsChanged(false);

    try {
      await changePassword(values.currentPassword, values.newPassword);

      reset();
      setIsChanged(true);
    } catch (error: unknown) {
      setServerError(getAccountError(error));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-text-primary">Password</h2>

      <p className="mt-1 text-sm text-text-secondary">
        After you change it, your other devices are signed out. This one stays
        signed in.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 max-w-md space-y-5"
      >
        <Input
          {...register("currentPassword")}
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isSubmitting}
          error={errors.currentPassword?.message}
        />

        <Input
          {...register("newPassword")}
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          disabled={isSubmitting}
          error={errors.newPassword?.message}
        />

        <Input
          {...register("confirmPassword")}
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          disabled={isSubmitting}
          error={errors.confirmPassword?.message}
        />

        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
          >
            {serverError}
          </p>
        )}

        {isChanged && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-success"
          >
            Your password has been changed.
          </p>
        )}

        <Button type="submit" loading={isSubmitting}>
          Change password
        </Button>
      </form>
    </div>
  );
}
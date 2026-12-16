import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useParams } from "react-router";

import Input from "../../components/ui/form/Input";
import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { PATHS } from "../../routes/paths";
import {
  getPasswordError,
  resetPassword,
} from "../../features/auth/api/auth.api";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../../features/auth/schemas/auth.schema";

// Opened from the email link: /reset-password/:token
export default function ResetPassword() {
  const { token } = useParams();

  const [isDone, setIsDone] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) return;

    setServerError("");

    try {
      await resetPassword(token, values.password);
      setIsDone(true);
    } catch (error: unknown) {
      setServerError(getPasswordError(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        {isDone ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">
              Password changed
            </h1>

            <p className="mt-3 text-sm text-text-secondary">
              Your password has been updated. You have been signed out of all
              devices, so please log in again.
            </p>

            <ButtonLink to={PATHS.login} fullWidth size="lg" className="mt-7">
              Go to login
            </ButtonLink>
          </div>
        ) : !token ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">
              Invalid reset link
            </h1>

            <p className="mt-3 text-sm text-text-secondary">
              This link is not complete. Please request a new one.
            </p>

            <ButtonLink
              to={PATHS.forgotPassword}
              fullWidth
              size="lg"
              className="mt-7"
            >
              Request a new link
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                Choose a new password
              </h1>

              <p className="mt-2 text-sm text-text-secondary">
                Use at least 8 characters.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              <Input
                {...register("password")}
                label="New password"
                type="password"
                autoComplete="new-password"
                required
                disabled={isSubmitting}
                error={errors.password?.message}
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
                  {serverError}{" "}
                  <Link
                    to={PATHS.forgotPassword}
                    className="font-medium underline"
                  >
                    Request a new link
                  </Link>
                </p>
              )}

              <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
                Reset password
              </Button>
            </form>
          </>
        )}

        {!isDone && (
          <p className="mt-6 text-center text-sm text-text-secondary">
            <Link
              to={PATHS.login}
              className="font-medium text-primary hover:underline"
            >
              Back to login
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
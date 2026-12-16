import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";

import Input from "../../components/ui/form/Input";
import Button from "../../components/ui/Button";
import { PATHS } from "../../routes/paths";
import {
  forgotPassword,
  getPasswordError,
} from "../../features/auth/api/auth.api";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../../features/auth/schemas/auth.schema";

export default function ForgotPassword() {
  const [sentTo, setSentTo] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError("");

    try {
      await forgotPassword(values.email);
      setSentTo(values.email);
    } catch (error: unknown) {
      setServerError(getPasswordError(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        {sentTo ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text-primary">
              Check your email
            </h1>

            <p className="mt-3 text-sm text-text-secondary">
              If an account exists for{" "}
              <span className="font-medium text-text-primary">{sentTo}</span>,
              we have sent a link to reset your password. It works for 1 hour.
              Check your spam folder too.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                Forgot your password?
              </h1>

              <p className="mt-2 text-sm text-text-secondary">
                Enter your email and we will send you a link to choose a new
                one.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              <Input
                {...register("email")}
                label="Email address"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={isSubmitting}
                error={errors.email?.message}
              />

              {serverError && (
                <p
                  role="alert"
                  className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
                >
                  {serverError}
                </p>
              )}

              <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
                Send reset link
              </Button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-text-secondary">
          <Link
            to={PATHS.login}
            className="font-medium text-primary hover:underline"
          >
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}

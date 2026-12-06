
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";

import Input from "../../components/ui/form/Input";
import Button from "../../components/ui/Button";

import {
  registerUser,
  getRegisterError,
} from "../../features/auth/api/auth.api";

import {
  registerSchema,
  type RegisterFormValues,
} from "../../features/auth/schemas/auth.schema";

export default function Register() {
  const [serverError, setServerError] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [emailSent, setEmailSent] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError("");

    try {
      const { confirmPassword, ...registerData } = values;

      const response = await registerUser(registerData);

      if (!response.success) {
        setServerError("Registration failed. Please try again.");
        return;
      }

      setEmailSent(response.emailSent !== false);
      setIsRegistered(true);
    } catch (error: unknown) {
      setServerError(getRegisterError(error));
    }
  };

  if (isRegistered) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mb-5 text-4xl">✉️</div>

          <h1 className="text-2xl font-bold text-text-primary">
            Check your email
          </h1>

          <p className="mt-3 text-sm leading-6 text-text-secondary">
            {emailSent
              ? "Your account has been created. We sent a verification link to your email address. Please verify your email before logging in."
              : "Your account has been created, but we could not send the verification email. Use the link below to get a new one."}
          </p>

          <p className="mt-3 text-sm text-text-secondary">
            {emailSent ? "Didn't get it? " : ""}
            <Link
              to="/verify-email"
              className="font-medium text-primary hover:underline"
            >
              Send a new verification email
            </Link>
          </p>

          <Link
            to="/login"
            className="mt-7 inline-block w-full rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            Join Sutra and discover your style.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <Input
            {...register("name")}
            label="Full name"
            type="text"
            placeholder="Your full name"
            autoComplete="name"
            required
            disabled={isSubmitting}
            error={errors.name?.message}
          />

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

          <Input
            {...register("password")}
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
            disabled={isSubmitting}
            error={errors.password?.message}
          />

          <Input
            {...register("confirmPassword")}
            label="Confirm password"
            type="password"
            placeholder="Enter your password again"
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

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={isSubmitting}
          >
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

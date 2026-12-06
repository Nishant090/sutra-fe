import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";

import Input from "../../components/ui/form/Input";
import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { PATHS } from "../../routes/paths";

import {
  verifyEmail,
  resendVerification,
  getVerifyError,
} from "../../features/auth/api/auth.api";

type Status = "verifying" | "success" | "error";

// Two jobs in one page:
//   /verify-email/:token  -> checks the token from the email link
//   /verify-email         -> lets the user ask for a new email
export default function VerifyEmail() {
  const { token } = useParams();

  const [status, setStatus] = useState<Status>(token ? "verifying" : "error");
  const [message, setMessage] = useState("");

  // In development React runs effects twice. The token can only be used once,
  // so this flag makes sure we call the server only one time.
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!token || hasStarted.current) return;
    hasStarted.current = true;

    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((error: unknown) => {
        setMessage(getVerifyError(error));
        setStatus("error");
      });
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 text-center shadow-sm sm:p-8">
        {status === "verifying" && (
          <>
            <h1 className="text-2xl font-bold text-text-primary">
              Verifying your email...
            </h1>
            <p className="mt-3 text-sm text-text-secondary">
              This only takes a moment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-text-primary">
              Email verified
            </h1>
            <p className="mt-3 text-sm text-text-secondary">
              Your account is ready. You can log in now.
            </p>
            <ButtonLink to={PATHS.login} fullWidth size="lg" className="mt-7">
              Go to login
            </ButtonLink>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-2xl font-bold text-text-primary">
              {token ? "We could not verify your email" : "Verify your email"}
            </h1>

            <p className="mt-3 text-sm text-text-secondary">
              {token
                ? `${message} Enter your email to get a new link.`
                : "Enter the email you signed up with and we will send a new link."}
            </p>

            <ResendForm />
          </>
        )}

        <p className="mt-6 text-sm text-text-secondary">
          <Link to={PATHS.login} className="font-medium text-primary hover:underline">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}

function ResendForm() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSending(true);

    try {
      await resendVerification(email.trim());
      setSent(true);
    } catch (error: unknown) {
      setError(getVerifyError(error));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <p
        role="status"
        className="mt-6 rounded-lg border border-border bg-background px-3 py-3 text-sm text-text-primary"
      >
        If this email needs verification, a new link is on its way. Check your
        inbox and spam folder. The link works for 15 minutes.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
      <Input
        name="email"
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={sending}
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <Button type="submit" fullWidth size="lg" loading={sending}>
        Send new link
      </Button>
    </form>
  );
}

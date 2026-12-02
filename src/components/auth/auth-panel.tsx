"use client";

import { useRef, useState, type FormEvent } from "react";

export interface EmailPasswordAuthClient {
  auth: {
    signInWithPassword: (credentials: {
      email: string;
      password: string;
    }) => Promise<{ error: { message: string } | null }>;
    signUp: (credentials: {
      email: string;
      password: string;
    }) => Promise<{
      data: { session: object | null };
      error: { message: string } | null;
    }>;
  };
}

interface AuthPanelProps {
  client: EmailPasswordAuthClient;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Authentication failed. Please try again.";
}

export function AuthPanel({ client }: AuthPanelProps) {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const modeRef = useRef<"signIn" | "signUp">("signIn");
  const busyRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) {
      return;
    }

    const submittedMode = modeRef.current;
    busyRef.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (submittedMode === "signIn") {
        const { error: signInError } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          throw signInError;
        }
        if (modeRef.current !== submittedMode) {
          return;
        }
        return;
      }

      const { data, error: signUpError } = await client.auth.signUp({
        email: email.trim(),
        password,
      });
      if (signUpError) {
        throw signUpError;
      }

      if (modeRef.current !== submittedMode) {
        return;
      }

      setMessage(
        data.session
          ? "Your account is ready."
          : "Account created. Check your email to confirm before signing in.",
      );
    } catch (submitError) {
      if (modeRef.current === submittedMode) {
        setError(getErrorMessage(submitError));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function toggleMode() {
    if (busyRef.current) {
      return;
    }

    const nextMode = modeRef.current === "signIn" ? "signUp" : "signIn";
    modeRef.current = nextMode;
    setMode(nextMode);
    setError("");
    setMessage("");
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[var(--paper)] px-4 py-8 text-[var(--charcoal)] sm:px-6 sm:py-12">
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[1rem] border border-[var(--rule)] bg-[var(--paper-white)] shadow-[0_18px_50px_rgba(24,52,47,0.12)] lg:min-h-[38rem] lg:grid-cols-[1fr_0.95fr]">
        <aside className="hidden flex-col justify-between bg-[var(--ink)] p-10 text-[var(--paper)] lg:flex xl:p-14">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-lg font-bold text-[var(--brass)]">
              B
            </span>
            <span className="text-sm font-semibold tracking-wide text-[var(--paper)]">
              Book Bulk Scanner
            </span>
          </div>
          <div className="max-w-md py-12">
            <div
              aria-hidden="true"
              className="mb-6 h-1 w-12 rounded-full bg-[var(--brass)]"
            />
            <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Every book, in its place.
            </h2>
            <p className="mt-5 text-base leading-7 text-[var(--paper)]/85">
              Scan a cover, review the details, and keep your collection
              organized in one private library.
            </p>
          </div>
          <p className="text-sm text-[var(--paper)]/75">
            Made for the books you want to remember.
          </p>
        </aside>

        <section className="flex items-center px-6 py-7 sm:px-10 sm:py-10 lg:justify-center lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ink)] text-base font-bold text-[var(--brass)]">
                B
              </span>
              <span className="text-sm font-semibold text-[var(--ink)]">
                Book Bulk Scanner
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                {mode === "signIn" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-3 text-sm leading-6 text-[var(--charcoal)]/75">
                {mode === "signIn"
                  ? "Sign in to manage your private book catalog."
                  : "Create an account to start building your private book catalog."}
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  className="block text-sm font-semibold text-[var(--charcoal)]"
                  htmlFor="auth-email"
                >
                  Email
                </label>
                <input
                  autoComplete="email"
                  className="mt-2 min-h-12 w-full rounded-lg border border-[var(--rule)] bg-[var(--paper-white)] px-4 text-base font-normal text-[var(--charcoal)] outline-none transition focus-visible:border-[var(--ink)] focus-visible:ring-4 focus-visible:ring-[var(--ink)]/10"
                  id="auth-email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>
              <div>
                <label
                  className="block text-sm font-semibold text-[var(--charcoal)]"
                  htmlFor="auth-password"
                >
                  Password
                </label>
                <input
                  aria-describedby={
                    mode === "signUp" ? "auth-password-hint" : undefined
                  }
                  autoComplete={
                    mode === "signIn" ? "current-password" : "new-password"
                  }
                  className="mt-2 min-h-12 w-full rounded-lg border border-[var(--rule)] bg-[var(--paper-white)] px-4 text-base font-normal text-[var(--charcoal)] outline-none transition focus-visible:border-[var(--ink)] focus-visible:ring-4 focus-visible:ring-[var(--ink)]/10"
                  id="auth-password"
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
                {mode === "signUp" && (
                  <span
                    className="mt-2 block text-xs font-normal text-[var(--charcoal)]/60"
                    id="auth-password-hint"
                  >
                    Use at least 6 characters.
                  </span>
                )}
              </div>
              {error && (
                <p
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
                  role="alert"
                >
                  {error}
                </p>
              )}
              {message && (
                <p
                  className="rounded-xl border border-[var(--sage)] bg-[var(--paper)] px-4 py-3 text-sm leading-5 text-[var(--ink)]"
                  role="status"
                >
                  {message}
                </p>
              )}
              <button
                aria-live="polite"
                className="min-h-12 w-full rounded-lg bg-[var(--oxblood)] px-5 font-semibold text-[var(--charcoal)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={busy}
                type="submit"
              >
                {busy
                  ? "Please wait..."
                  : mode === "signIn"
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <p className="mt-7 border-t border-[var(--rule)] pt-6 text-center text-sm text-[var(--charcoal)]/75">
              {mode === "signIn"
                ? "New to Book Bulk Scanner?"
                : "Already have an account?"}{" "}
              <button
                className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 transition hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                disabled={busy}
                onClick={toggleMode}
                type="button"
              >
                {mode === "signIn" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

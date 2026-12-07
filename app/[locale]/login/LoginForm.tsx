"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

type Mode = "password" | "link";
type State = "idle" | "sending" | "sent" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Admin sign-in.
 *
 * Password is the primary path so sign-in does not depend on an email arriving.
 * The magic link stays as a fallback and as the recovery route when a password
 * is lost or an account has none set.
 *
 * Two deliberate choices:
 *
 *   - One error message for every failure. "No such account", "wrong password",
 *     and "not an admin" must be indistinguishable, or the form becomes an
 *     account-enumeration oracle.
 *   - No success path renders until the sign-in actually resolves. A premature
 *     "signed in" state on a failed attempt is the most misleading thing a login
 *     form can do.
 */
export default function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";

  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const switchMode = (next: Mode) => {
    setMode(next);
    setState("idle");
    setErrorMsg("");
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;

    const clean = email.trim();
    if (!EMAIL_RE.test(clean)) {
      setErrorMsg(t("errorEmail"));
      setState("error");
      return;
    }
    if (!password) {
      setErrorMsg(t("errorPassword"));
      setState("error");
      return;
    }

    setState("sending");
    try {
      const res = await signIn("credentials", {
        email: clean,
        password,
        redirect: false,
      });

      if (res?.error) {
        // Auth.js surfaces a 429 (our proxy limiter) differently from a plain
        // rejection; both are reported without revealing why.
        setErrorMsg(
          String(res.error).includes("429") ? t("errorRateLimit") : t("errorMismatch")
        );
        setState("error");
        setPassword("");
        return;
      }

      // A real session is required before navigating. router.refresh() makes
      // the server component re-read the new cookie.
      router.push(next);
      router.refresh();
    } catch {
      setErrorMsg(t("errorGeneric"));
      setState("error");
    }
  };

  const submitLink = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;

    const clean = email.trim();
    if (!EMAIL_RE.test(clean)) {
      setErrorMsg(t("errorEmail"));
      setState("error");
      return;
    }

    setState("sending");
    try {
      const res = await signIn("resend", { email: clean, redirect: false });
      if (res?.error) throw new Error(res.error);
      setState("sent");
    } catch {
      setErrorMsg(t("errorGeneric"));
      setState("error");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted focus:border-river/50 focus:outline-none";

  const heading =
    state === "sent" && mode === "link"
      ? t("headingSent")
      : mode === "password"
        ? t("headingPassword")
        : t("headingLink");

  const body =
    state === "sent" && mode === "link"
      ? t("bodySent")
      : mode === "password"
        ? t("bodyPassword")
        : t("bodyLink");

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col justify-center px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        {t("eyebrow")}
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        {heading}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-secondary">{body}</p>

      {!(state === "sent" && mode === "link") && (
        <form
          onSubmit={mode === "password" ? submitPassword : submitLink}
          className="mt-10"
        >
          <label htmlFor="login-email" className="sr-only">
            {t("emailLabel")}
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="username"
            maxLength={254}
            placeholder={t("emailLabel")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />

          {mode === "password" && (
            <>
              <label htmlFor="login-password" className="sr-only">
                {t("passwordLabel")}
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                maxLength={200}
                placeholder={t("passwordLabel")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`mt-3 ${inputClass}`}
              />
            </>
          )}

          <button
            type="submit"
            disabled={state === "sending"}
            className="mt-4 w-full rounded-xl bg-brand px-6 py-3 text-sm font-medium text-card transition-colors duration-200 hover:bg-brand-hover disabled:cursor-wait disabled:opacity-60"
          >
            {state === "sending"
              ? mode === "password"
                ? t("submitting")
                : t("sending")
              : mode === "password"
                ? t("submitPassword")
                : t("submitLink")}
          </button>

          <button
            type="button"
            onClick={() => switchMode(mode === "password" ? "link" : "password")}
            className="mt-4 text-sm text-river transition-colors hover:text-ink"
          >
            {mode === "password" ? t("useLink") : t("usePassword")}
          </button>

          <p role="status" aria-live="polite" className="mt-3 font-mono text-[11px]">
            {state === "error" && <span className="text-clay">{errorMsg}</span>}
          </p>
        </form>
      )}

      <p className="mt-10 text-xs leading-relaxed text-muted">{t("noSignup")}</p>
    </main>
  );
}

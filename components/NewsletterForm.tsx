"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

type State = "idle" | "sending" | "done" | "error";

/** Newsletter signup — double opt-in, so success means "check your inbox". */
export default function NewsletterForm({ source = "footer" }: { source?: string }) {
  const t = useTranslations("newsletter");
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [state, setState] = useState<State>("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source, _honey: honey }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div role="status" className="rounded-xl border border-safe/40 bg-paper/50 p-4">
        <p className="font-mono text-[10px] tracking-[0.16em] text-safe uppercase">
          {t("success")}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
        {t("heading")}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-secondary">{t("body")}</p>
      <div className="mt-3 flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          placeholder={t("emailLabel")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-river/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="shrink-0 rounded-lg bg-brand px-4 py-2 text-xs font-medium text-card transition-colors hover:bg-brand-hover disabled:cursor-wait disabled:opacity-60"
        >
          {state === "sending" ? t("sending") : t("cta")}
        </button>
      </div>
      <input
        type="text"
        name="_honey"
        value={honey}
        onChange={(e) => setHoney(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <p role="status" aria-live="polite" className="mt-1.5 font-mono text-[10px]">
        {state === "error" && <span className="text-clay">{t("error")}</span>}
      </p>
    </form>
  );
}

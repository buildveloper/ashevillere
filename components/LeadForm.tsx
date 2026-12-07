"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { LeadSource } from "@/lib/lead";

type FormState = "idle" | "sending" | "done" | "error";

export interface LeadFormProps {
  source: LeadSource;
  /** Which panels returned real results, when the form sits under a lookup. */
  contextPanels?: string[];
  /** Pre-fill the address, e.g. from a lookup result. */
  address?: string;
  /** Attach the inquiry to a specific directory profile. */
  providerId?: string;
  /** Heading override; defaults to the generic lead heading. */
  headingOverride?: string;
  /** Compact variant renders fewer fields (used inline on guides). */
  compact?: boolean;
  className?: string;
}

/**
 * LeadForm — the single contextual lead capture used across the site.
 *
 * Submits to /api/lead, which persists the row before attempting any email.
 * Success is shown only after a real 2xx, and the API returns 2xx whenever the
 * row was saved — a notification failure does not surface as a failed
 * submission, because that would prompt a duplicate.
 */
export default function LeadForm({
  source,
  contextPanels,
  address,
  providerId,
  headingOverride,
  compact = false,
  className,
}: LeadFormProps) {
  const t = useTranslations("lead");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim(),
          phone: phone.trim() || undefined,
          message: message.trim() || undefined,
          address: address || undefined,
          source,
          sourcePath:
            typeof window !== "undefined" ? window.location.pathname : undefined,
          contextPanels,
          providerId,
          consent: true,
          _honey: honey,
        }),
      });

      if (res.ok) {
        setState("done");
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setErrorMsg(data?.error ?? t("error"));
      setState("error");
    } catch {
      setErrorMsg(t("error"));
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className={className}>
        <div
          role="status"
          className="rounded-xl border border-safe/40 bg-surface p-6"
        >
          <p className="font-mono text-[10px] tracking-[0.18em] text-safe uppercase">
            {t("success")}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-secondary">
            {t("disclosure")}
          </p>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-river/50 focus:outline-none";

  return (
    <form onSubmit={submit} className={className}>
      <div className="rounded-xl border border-line bg-surface p-6">
        <p className="font-mono text-[10px] tracking-[0.18em] text-contour uppercase">
          {t("heading")}
        </p>
        <h3 className="mt-2 font-display text-xl font-medium text-ink">
          {headingOverride ?? t("body")}
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`lead-name-${source}`} className="sr-only">
              {t("nameLabel")}
            </label>
            <input
              id={`lead-name-${source}`}
              type="text"
              autoComplete="name"
              maxLength={120}
              placeholder={t("nameLabel")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`lead-email-${source}`} className="sr-only">
              {t("emailLabel")}
            </label>
            <input
              id={`lead-email-${source}`}
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              placeholder={t("emailLabel")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {!compact && (
          <div className="mt-3">
            <label htmlFor={`lead-phone-${source}`} className="sr-only">
              {t("phoneLabel")}
            </label>
            <input
              id={`lead-phone-${source}`}
              type="tel"
              autoComplete="tel"
              maxLength={40}
              placeholder={t("phoneLabel")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        <div className="mt-3">
          <label htmlFor={`lead-message-${source}`} className="sr-only">
            {t("messageLabel")}
          </label>
          <textarea
            id={`lead-message-${source}`}
            rows={3}
            maxLength={1000}
            placeholder={t("messagePlaceholder")}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* Honeypot — hidden from humans and assistive tech. */}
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

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={state === "sending"}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors duration-200 hover:bg-brand-hover disabled:cursor-wait disabled:opacity-60"
          >
            {state === "sending" ? t("sending") : t("submit")}
          </button>
          <p className="text-[11px] leading-relaxed text-muted">{t("disclosure")}</p>
        </div>

        <p role="status" aria-live="polite" className="mt-2 font-mono text-[11px]">
          {state === "error" && <span className="text-clay">{errorMsg}</span>}
        </p>
      </div>
    </form>
  );
}

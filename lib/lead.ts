/**
 * Lead capture — persist first, notify second.
 *
 * Order of operations is deliberate and load-bearing:
 *
 *   1. Validate.
 *   2. Insert the lead row. This is the authoritative record.
 *   3. Best-effort notify the owner by email.
 *
 * The previous version only emailed, so a Resend failure lost the lead and
 * returned a 502. That made revenue proof impossible: the one record of demand
 * was an outbound email. A lead is now recorded even when the notification
 * fails, and the request only fails when the database write fails.
 *
 * Compliance note (NC G.S. 93A-2(a) / 93A-6(a)(9)): a lead row carries no
 * price, value, commission, or outcome field. Revenue is booked on flat-fee
 * placements, never on an inquiry. See lib/monetization-schema.ts.
 */

import { createHash, randomUUID } from "node:crypto";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LEN = 254;
const MAX_NAME_LEN = 120;
const MAX_PHONE_LEN = 40;
const MAX_ADDRESS_LEN = 200;
const MAX_MESSAGE_LEN = 1000;
const MAX_PATH_LEN = 300;

export const LEAD_SOURCES = [
  "address_result",
  "neighborhood",
  "guide",
  "directory_profile",
  "footer_contact",
  "insurance_quote",
  "moving_help",
  "partnership",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface LeadPayload {
  email: string;
  name?: string;
  phone?: string;
  /** Canonical matched address, when the lead came from a lookup. */
  address?: string;
  message?: string;
  source: LeadSource;
  /** Path the submission came from, for attribution. */
  sourcePath?: string;
  zip?: string;
  /** Panel keys that returned real results when the lead was captured. */
  contextPanels?: string[];
  /** Present when submitted from a specific provider profile. */
  providerId?: string;
  /** Explicit marketing consent. Absent means no consent for follow-up. */
  consent?: boolean;
}

export type LeadValidation =
  | { ok: true; payload: LeadPayload }
  | { ok: false; error: string };

function isLeadSource(value: unknown): value is LeadSource {
  return (
    typeof value === "string" &&
    (LEAD_SOURCES as readonly string[]).includes(value)
  );
}

/** Validate and normalize a lead submission (pure, unit-testable). */
export function validateLead(input: unknown): LeadValidation {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Invalid submission." };
  }
  const raw = input as Record<string, unknown>;
  const { email, name, phone, address, message, _honey } = raw;

  // Honeypot: a real visitor never fills this hidden field.
  if (typeof _honey === "string" && _honey.length > 0) {
    return { ok: false, error: "Invalid submission." };
  }

  if (typeof email !== "string") {
    return { ok: false, error: "Enter a valid email address." };
  }
  const cleanEmail = email.trim();
  if (cleanEmail.length > MAX_EMAIL_LEN || !EMAIL_RE.test(cleanEmail)) {
    return { ok: false, error: "Enter a valid email address." };
  }

  // Source is required and must be from the known vocabulary. A lead with an
  // invented source would corrupt the attribution breakdown.
  if (!isLeadSource(raw.source)) {
    return { ok: false, error: "Invalid submission." };
  }

  const clean = (value: unknown, max: number): string | undefined => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim().slice(0, max);
    return trimmed || undefined;
  };

  const contextPanels = Array.isArray(raw.contextPanels)
    ? raw.contextPanels
        .filter((p): p is string => typeof p === "string")
        .slice(0, 8)
    : undefined;

  return {
    ok: true,
    payload: {
      email: cleanEmail,
      name: clean(name, MAX_NAME_LEN),
      phone: clean(phone, MAX_PHONE_LEN),
      address: clean(address, MAX_ADDRESS_LEN),
      message: clean(message, MAX_MESSAGE_LEN),
      source: raw.source,
      sourcePath: clean(raw.sourcePath, MAX_PATH_LEN),
      zip:
        typeof raw.zip === "string" && /^\d{5}$/.test(raw.zip.trim())
          ? raw.zip.trim()
          : undefined,
      contextPanels: contextPanels?.length ? contextPanels : undefined,
      providerId: clean(raw.providerId, 64),
      consent: raw.consent === true,
    },
  };
}

/**
 * Salted one-way hash of a client IP, used only for abuse triage.
 * Returns undefined when no salt is configured — an unsalted hash of an IP is
 * trivially reversible against the IPv4 space, so it would be worse than
 * storing nothing.
 */
export function hashIp(ip: string | undefined | null): string | undefined {
  const salt = process.env.IP_HASH_SALT?.trim();
  if (!salt || !ip) return undefined;
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Send the owner notification. Returns ok:false with a detail on failure —
 * but the caller must not treat that as a failed submission.
 */
export async function notifyLead(
  payload: LeadPayload
): Promise<{ ok: boolean; detail?: string }> {
  const apiKey = process.env.AUTH_RESEND_KEY?.trim();
  const to =
    process.env.LEAD_NOTIFICATION_EMAIL?.trim() ||
    process.env.FORMSUBMIT_EMAIL?.trim();
  if (!apiKey || !to) {
    return { ok: false, detail: "Resend key or notification address not configured" };
  }

  const subject = payload.providerId
    ? `New directory inquiry — ${payload.source}`
    : payload.address
      ? `New lead — ${payload.address}`
      : `New lead — ${payload.source}`;

  const lines = [
    `Source: ${payload.source}`,
    payload.sourcePath ? `Path: ${payload.sourcePath}` : null,
    payload.name ? `Name: ${payload.name}` : null,
    `Email: ${payload.email}`,
    payload.phone ? `Phone: ${payload.phone}` : null,
    payload.address ? `Address: ${payload.address}` : null,
    payload.zip ? `ZIP: ${payload.zip}` : null,
    payload.providerId ? `Provider: ${payload.providerId}` : null,
    payload.contextPanels?.length
      ? `Panels returned: ${payload.contextPanels.join(", ")}`
      : null,
    payload.message ? `Message: ${payload.message}` : null,
    `Marketing consent: ${payload.consent ? "yes" : "no"}`,
  ].filter(Boolean);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:
          process.env.EMAIL_FROM?.trim() ||
          "AshevilleRE <onboarding@resend.dev>",
        to,
        subject,
        text: lines.join("\n"),
        reply_to: payload.email,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        ok: false,
        detail: `Resend HTTP ${res.status}: ${body.slice(0, 180)}`,
      };
    }
    const data = (await res.json().catch(() => null)) as { id?: string } | null;
    if (!data?.id) return { ok: false, detail: "Resend returned no message id" };
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      detail:
        err instanceof Error && err.name === "TimeoutError"
          ? "Resend timed out after 8s"
          : "Resend unreachable",
    };
  }
}

/** Row shape for a lead insert, built once so the route and tests agree. */
export interface LeadRow {
  id: string;
  createdAt: Date;
  name: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  source: LeadSource;
  sourcePath: string | null;
  address: string | null;
  zip: string | null;
  contextPanels: string | null;
  providerId: string | null;
  status: "new";
  consentAt: Date | null;
  ipHash: string | null;
}

/** Build the insertable row from a validated payload (pure). */
export function buildLeadRow(
  payload: LeadPayload,
  options: { ip?: string; now?: Date } = {}
): LeadRow {
  const now = options.now ?? new Date();
  return {
    id: randomUUID(),
    createdAt: now,
    name: payload.name ?? null,
    email: payload.email,
    phone: payload.phone ?? null,
    message: payload.message ?? null,
    source: payload.source,
    sourcePath: payload.sourcePath ?? null,
    address: payload.address ?? null,
    zip: payload.zip ?? null,
    contextPanels: payload.contextPanels?.length
      ? JSON.stringify(payload.contextPanels)
      : null,
    providerId: payload.providerId ?? null,
    status: "new",
    consentAt: payload.consent ? now : null,
    ipHash: hashIp(options.ip) ?? null,
  };
}

/**
 * Admin allowlist — pure, unit-testable.
 *
 * Access is an explicit email allowlist (`ADMIN_EMAILS`), not a role column.
 * There is exactly one intended operator, and an allowlist means granting or
 * revoking access is a config change with no migration and no chance of a
 * stale role row surviving someone's departure.
 */

export const DEFAULT_ADMIN_EMAILS = ["buildveloper@gmail.com"];

/** Parse the allowlist, lowercased, falling back to the documented default. */
export function adminEmails(raw: string | undefined): string[] {
  const parsed = (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_ADMIN_EMAILS;
}

/** Whether an email is on the allowlist. */
export function isAdminEmail(
  email: string | null | undefined,
  raw: string | undefined = process.env.ADMIN_EMAILS
): boolean {
  if (!email) return false;
  return adminEmails(raw).includes(email.trim().toLowerCase());
}

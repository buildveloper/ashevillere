/**
 * CSV export builders — pure, unit-tested.
 *
 * These produce the downloadable reports a buyer evaluates. Correctness
 * matters more than elegance here: a CSV that mangles a comma in a street
 * address or a quote in a legal name is a report that cannot be reconciled,
 * and an unquoted newline silently turns one row into two.
 *
 * Rules implemented (RFC 4180):
 *   - Fields containing a comma, a double quote, CR or LF are quoted.
 *   - A double quote inside a quoted field is doubled.
 *   - Rows are CRLF-terminated so Excel and Sheets both open them cleanly.
 *   - A UTF-8 BOM is prepended by the route handler so Excel does not
 *     mangle accented characters in names and addresses.
 */

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | boolean | Date | null | undefined;
}

function formatCell(value: string | number | boolean | Date | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return value.toISOString();
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

/** Escape and quote a single field per RFC 4180. */
export function csvField(value: string | number | boolean | Date | null | undefined): string {
  const raw = formatCell(value);
  if (raw === "") return "";

  const needsQuoting = /[",\r\n]/.test(raw);
  if (!needsQuoting) return raw;

  return `"${raw.replace(/"/g, '""')}"`;
}

/** Render rows to a CSV string (without a BOM). */
export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((c) => csvField(c.header)).join(",");
  const body = rows.map((row) =>
    columns.map((c) => csvField(c.value(row))).join(",")
  );
  return [header, ...body].join("\r\n");
}

/** CSV with a UTF-8 BOM, ready to send as a download. */
export function toCsvWithBom<T>(rows: T[], columns: CsvColumn<T>[]): string {
  return `\uFEFF${toCsv(rows, columns)}`;
}

/**
 * A filesystem-safe filename stem. Timestamps make repeated exports
 * distinguishable without overwriting, which matters when a buyer is comparing
 * reports over time.
 */
export function reportFilename(prefix: string, now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const safe = prefix.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "");
  return `${safe || "report"}-${stamp}.csv`;
}

/* ------------------------------------------------------------------ */
/* Column definitions — one per dataset                                */
/* ------------------------------------------------------------------ */

export interface LeadExportRow {
  id: string;
  createdAt: Date;
  name: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  source: string;
  sourcePath: string | null;
  address: string | null;
  zip: string | null;
  status: string;
  providerId: string | null;
}

export const LEAD_COLUMNS: CsvColumn<LeadExportRow>[] = [
  { header: "Lead ID", value: (r) => r.id },
  { header: "Created (UTC)", value: (r) => r.createdAt },
  { header: "Name", value: (r) => r.name },
  { header: "Email", value: (r) => r.email },
  { header: "Phone", value: (r) => r.phone },
  { header: "Message", value: (r) => r.message },
  { header: "Source", value: (r) => r.source },
  { header: "Source path", value: (r) => r.sourcePath },
  { header: "Address", value: (r) => r.address },
  { header: "ZIP", value: (r) => r.zip },
  { header: "Status", value: (r) => r.status },
  { header: "Provider ID", value: (r) => r.providerId },
];

export interface ClickExportRow {
  id: number;
  createdAt: Date;
  programSlug: string;
  programName: string;
  placement: string | null;
  path: string | null;
}

export const CLICK_COLUMNS: CsvColumn<ClickExportRow>[] = [
  { header: "Click ID", value: (r) => r.id },
  { header: "Created (UTC)", value: (r) => r.createdAt },
  { header: "Program slug", value: (r) => r.programSlug },
  { header: "Program", value: (r) => r.programName },
  { header: "Placement", value: (r) => r.placement },
  { header: "Path", value: (r) => r.path },
];

export interface PlacementExportRow {
  id: string;
  name: string;
  tier: string;
  contactName: string;
  contactEmail: string;
  activeFrom: string;
  activeTo: string;
  priceCents: number;
  providerId: string | null;
}

export const PLACEMENT_COLUMNS: CsvColumn<PlacementExportRow>[] = [
  { header: "Placement ID", value: (r) => r.id },
  { header: "Business", value: (r) => r.name },
  { header: "Tier", value: (r) => r.tier },
  { header: "Contact name", value: (r) => r.contactName },
  { header: "Contact email", value: (r) => r.contactEmail },
  { header: "Active from", value: (r) => r.activeFrom },
  { header: "Active to", value: (r) => r.activeTo },
  { header: "Flat fee (USD)", value: (r) => (r.priceCents / 100).toFixed(2) },
  { header: "Provider ID", value: (r) => r.providerId },
];

export interface SubscriberExportRow {
  id: string;
  email: string;
  createdAt: Date;
  confirmedAt: Date | null;
  source: string | null;
  zip: string | null;
}

export const SUBSCRIBER_COLUMNS: CsvColumn<SubscriberExportRow>[] = [
  { header: "Subscriber ID", value: (r) => r.id },
  { header: "Email", value: (r) => r.email },
  { header: "Created (UTC)", value: (r) => r.createdAt },
  { header: "Confirmed (UTC)", value: (r) => r.confirmedAt },
  { header: "Confirmed?", value: (r) => r.confirmedAt !== null },
  { header: "Source", value: (r) => r.source },
  { header: "ZIP", value: (r) => r.zip },
];

export interface LookupExportRow {
  zip: string | null;
  lookups: number;
  flood: number;
  str: number;
  recovery: number;
}

export const LOOKUP_COLUMNS: CsvColumn<LookupExportRow>[] = [
  { header: "ZIP", value: (r) => r.zip },
  { header: "Lookups", value: (r) => r.lookups },
  { header: "Flood results", value: (r) => r.flood },
  { header: "STR results", value: (r) => r.str },
  { header: "Recovery results", value: (r) => r.recovery },
];

/** Dataset registry used by the export route and the admin report page. */
export const REPORT_DATASETS = {
  leads: { label: "Leads", columns: LEAD_COLUMNS },
  clicks: { label: "Affiliate clicks", columns: CLICK_COLUMNS },
  placements: { label: "Placements", columns: PLACEMENT_COLUMNS },
  subscribers: { label: "Newsletter subscribers", columns: SUBSCRIBER_COLUMNS },
  lookups: { label: "Lookup volume by ZIP", columns: LOOKUP_COLUMNS },
} as const;

export type ReportDataset = keyof typeof REPORT_DATASETS;

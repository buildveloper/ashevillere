import type { LookupResult, PanelKey } from "./lookup";

/**
 * Whether a property page may be indexed and submitted to search engines.
 *
 * This is a deliberate, conservative gate. A property page renders whatever
 * the live lookup returned, including honest "unavailable" panels — that is
 * correct behaviour for a visitor. But publishing such a page to Google at
 * scale is a different act: it would put hundreds of 200-status pages with no
 * substantive data into the index, which is precisely the "plausible-looking
 * placeholder" failure this project is defined against.
 *
 * So: index only when every panel returned a real result. Anything else stays
 * accessible, shareable, and followable, but carries `noindex`.
 */

const PANELS: PanelKey[] = ["flood", "str", "recovery", "schools"];

export interface IndexabilityInput {
  /** Geocoder outcome for the address. */
  geocodeStatus: string;
  /** Live lookup result, or null when the lookup itself could not run. */
  result: LookupResult | null;
}

export interface Indexability {
  indexable: boolean;
  /** Panels that did not return real data — the reason for the decision. */
  unavailablePanels: PanelKey[];
}

export function propertyIndexability({
  geocodeStatus,
  result,
}: IndexabilityInput): Indexability {
  // The address must resolve to a point inside Buncombe County. "outside",
  // "no-match" and "error" all mean there is no property here to describe.
  if (geocodeStatus !== "in-scope") {
    return { indexable: false, unavailablePanels: [] };
  }
  if (!result) {
    return { indexable: false, unavailablePanels: [...PANELS] };
  }

  const unavailablePanels = PANELS.filter(
    (key) => result[key]?.status !== "result"
  );

  return {
    indexable: unavailablePanels.length === 0,
    unavailablePanels,
  };
}

/**
 * A stable, human-readable title for a property page, e.g.
 * "48 Griffing Blvd, Asheville — flood zone, STR rules, and school assignment".
 *
 * Uses the geocoder's canonical matched address when available so the heading
 * reflects what the county matched, not what the visitor typed.
 */
export function propertyTitle(matchedAddress: string | undefined): string {
  const base = (matchedAddress ?? "Property").split(",").slice(0, 2).join(",").trim();
  return `${base} — flood zone, STR rules, and school assignment`;
}

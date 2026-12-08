import { describe, expect, it } from "vitest";
import {
  propertyIndexability,
  propertyTitle,
} from "./property-page";
import type { LookupResult, LookupPanelResult } from "./lookup";

function result(
  statuses: Partial<Record<keyof LookupResult, LookupPanelResult["status"]>>
): LookupResult {
  const make = (
    key: keyof LookupResult,
    fallback: LookupPanelResult["status"]
  ): LookupPanelResult => ({
    key,
    status: statuses[key] ?? fallback,
  });
  return {
    flood: make("flood", "result"),
    str: make("str", "result"),
    recovery: make("recovery", "result"),
    schools: make("schools", "result"),
  };
}

describe("propertyIndexability", () => {
  it("indexes only when the address is in scope and all four panels returned data", () => {
    const { indexable, unavailablePanels } = propertyIndexability({
      geocodeStatus: "in-scope",
      result: result({}),
    });
    expect(indexable).toBe(true);
    expect(unavailablePanels).toEqual([]);
  });

  it("refuses to index when any panel is unavailable", () => {
    const { indexable, unavailablePanels } = propertyIndexability({
      geocodeStatus: "in-scope",
      result: result({ schools: "unavailable" }),
    });
    expect(indexable).toBe(false);
    expect(unavailablePanels).toEqual(["schools"]);
  });

  it("refuses to index when any panel errored", () => {
    const { indexable, unavailablePanels } = propertyIndexability({
      geocodeStatus: "in-scope",
      result: result({ flood: "error", str: "unavailable" }),
    });
    expect(indexable).toBe(false);
    expect(unavailablePanels).toEqual(["flood", "str"]);
  });

  it("refuses to index a page whose lookup never ran", () => {
    const { indexable, unavailablePanels } = propertyIndexability({
      geocodeStatus: "in-scope",
      result: null,
    });
    expect(indexable).toBe(false);
    expect(unavailablePanels).toHaveLength(4);
  });

  it("refuses to index an address outside the county", () => {
    expect(
      propertyIndexability({ geocodeStatus: "outside", result: result({}) })
        .indexable
    ).toBe(false);
  });

  it("refuses to index an unmatched or failed geocode", () => {
    for (const status of ["no-match", "error"]) {
      expect(
        propertyIndexability({ geocodeStatus: status, result: result({}) })
          .indexable
      ).toBe(false);
    }
  });

  it("does not treat a not-connected panel as a real result", () => {
    const { indexable } = propertyIndexability({
      geocodeStatus: "in-scope",
      result: result({ recovery: "not-connected" }),
    });
    expect(indexable).toBe(false);
  });
});

describe("propertyTitle", () => {
  it("uses the geocoder's canonical street and city", () => {
    expect(propertyTitle("48 S GRIFFING BLVD, ASHEVILLE, NC, 28804")).toBe(
      "48 S GRIFFING BLVD, ASHEVILLE — flood zone, STR rules, and school assignment"
    );
  });

  it("never emits a bare dangling separator", () => {
    expect(propertyTitle(undefined)).toBe(
      "Property — flood zone, STR rules, and school assignment"
    );
  });
});

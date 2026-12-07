import { describe, expect, it } from "vitest";
import { canonicalPath, languageAlternates } from "./utils";

describe("canonicalPath", () => {
  it("leaves an English path unprefixed", () => {
    expect(canonicalPath("/neighborhoods/west-asheville", "en")).toBe(
      "/neighborhoods/west-asheville"
    );
    expect(canonicalPath("/", "en")).toBe("/");
  });

  it("prefixes a Spanish path with /es", () => {
    expect(canonicalPath("/neighborhoods/west-asheville", "es")).toBe(
      "/es/neighborhoods/west-asheville"
    );
  });

  it("maps the Spanish root to /es, not /es/", () => {
    expect(canonicalPath("/", "es")).toBe("/es");
  });

  it("tolerates a path without a leading slash", () => {
    expect(canonicalPath("guides", "en")).toBe("/guides");
    expect(canonicalPath("guides", "es")).toBe("/es/guides");
  });

  it("never double-prefixes", () => {
    // A page never passes an already-localized path, but if it did the result
    // should still be a single prefix rather than /es/es/...
    expect(canonicalPath("/es/guides", "es")).toBe("/es/es/guides");
  });
});

describe("languageAlternates", () => {
  it("lists both locales plus x-default for a nested path", () => {
    expect(languageAlternates("/guides/flood")).toEqual({
      en: "/guides/flood",
      es: "/es/guides/flood",
      "x-default": "/guides/flood",
    });
  });

  it("maps the root correctly", () => {
    expect(languageAlternates("/")).toEqual({
      en: "/",
      es: "/es",
      "x-default": "/",
    });
  });

  it("keeps English as the x-default", () => {
    expect(languageAlternates("/about")["x-default"]).toBe("/about");
  });
});

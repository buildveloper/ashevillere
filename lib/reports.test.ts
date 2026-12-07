import { describe, expect, it } from "vitest";
import {
  CLICK_COLUMNS,
  LEAD_COLUMNS,
  LOOKUP_COLUMNS,
  PLACEMENT_COLUMNS,
  REPORT_DATASETS,
  SUBSCRIBER_COLUMNS,
  csvField,
  reportFilename,
  toCsv,
  toCsvWithBom,
  type ClickExportRow,
  type LeadExportRow,
} from "./reports";

describe("csvField", () => {
  it("leaves a simple value unquoted", () => {
    expect(csvField("West Asheville")).toBe("West Asheville");
    expect(csvField(42)).toBe("42");
    expect(csvField(0)).toBe("0");
  });

  it("quotes a value containing a comma", () => {
    expect(csvField("Asheville, NC")).toBe('"Asheville, NC"');
  });

  it("doubles an embedded double quote", () => {
    expect(csvField('He said "hi"')).toBe('"He said ""hi"""');
  });

  it("quotes a value containing a newline so it cannot split a row", () => {
    expect(csvField("line one\nline two")).toBe('"line one\nline two"');
    expect(csvField("crlf\r\nhere")).toBe('"crlf\r\nhere"');
  });

  it("renders dates as ISO, empty for invalid dates", () => {
    expect(csvField(new Date("2026-12-07T12:00:00Z"))).toBe(
      "2026-12-07T12:00:00.000Z"
    );
    expect(csvField(new Date("nonsense"))).toBe("");
  });

  it("renders booleans explicitly rather than 1/0", () => {
    expect(csvField(true)).toBe("true");
    expect(csvField(false)).toBe("false");
  });

  it("renders null and undefined as empty", () => {
    expect(csvField(null)).toBe("");
    expect(csvField(undefined)).toBe("");
  });
});

describe("toCsv", () => {
  it("writes a header even with no rows", () => {
    expect(toCsv<LeadExportRow>([], LEAD_COLUMNS)).toBe(
      LEAD_COLUMNS.map((c) => c.header).join(",")
    );
  });

  it("uses CRLF row terminators", () => {
    const csv = toCsv([{ a: 1 } as never], [{ header: "A", value: () => 1 }]);
    expect(csv).toBe('A\r\n1');
  });

  it("escapes a street address containing a comma without shifting columns", () => {
    const row: LeadExportRow = {
      id: "lead_1",
      createdAt: new Date("2026-12-07T12:00:00Z"),
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: null,
      message: 'Looking in "West Asheville", near Haywood Rd',
      source: "neighborhood",
      sourcePath: "/neighborhoods/west-asheville",
      address: "48 Griffing Blvd, Asheville, NC 28804",
      zip: "28804",
      status: "new",
      providerId: null,
    };
    const csv = toCsv([row], LEAD_COLUMNS);
    const dataLine = csv.split("\r\n")[1];

    // Count top-level commas outside quotes — must equal columns - 1.
    let commas = 0;
    let inQuotes = false;
    for (let i = 0; i < dataLine.length; i++) {
      const ch = dataLine[i];
      if (ch === '"') {
        if (inQuotes && dataLine[i + 1] === '"') {
          i++;
          continue;
        }
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        commas++;
      }
    }
    expect(commas).toBe(LEAD_COLUMNS.length - 1);
  });

  it("keeps a multi-line message inside a single row", () => {
    const row: LeadExportRow = {
      id: "lead_2",
      createdAt: new Date("2026-12-07T12:00:00Z"),
      name: null,
      email: "x@example.com",
      phone: null,
      message: "First line\nSecond line",
      source: "guide",
      sourcePath: null,
      address: null,
      zip: null,
      status: "new",
      providerId: null,
    };
    const csv = toCsv([row], LEAD_COLUMNS);
    // Header + one row; the newline must be inside quotes, not a row break.
    expect(csv.split("\r\n")).toHaveLength(2);
  });
});

describe("toCsvWithBom", () => {
  it("prepends a UTF-8 BOM so Excel does not mangle accents", () => {
    const out = toCsvWithBom([{ a: "José" } as never], [
      { header: "Name", value: (r: { a: string }) => r.a },
    ]);
    expect(out.charCodeAt(0)).toBe(0xfeff);
    expect(out).toContain("José");
  });
});

describe("reportFilename", () => {
  it("produces a sorted, filesystem-safe name with a timestamp", () => {
    const name = reportFilename("Leads export", new Date("2026-12-07T12:34:56Z"));
    expect(name).toBe("Leads-export-2026-12-07T12-34-56.csv");
  });

  it("falls back to a usable stem when the prefix has no safe characters", () => {
    expect(reportFilename("!!!", new Date("2026-01-01T00:00:00Z"))).toBe(
      "report-2026-01-01T00-00-00.csv"
    );
  });
});

describe("dataset registry", () => {
  it("exposes every dataset the admin exports", () => {
    expect(Object.keys(REPORT_DATASETS).sort()).toEqual([
      "clicks",
      "leads",
      "lookups",
      "placements",
      "subscribers",
    ]);
  });

  it("gives each dataset a label and at least one column", () => {
    for (const dataset of Object.values(REPORT_DATASETS)) {
      expect(dataset.label.length).toBeGreaterThan(0);
      expect(dataset.columns.length).toBeGreaterThan(0);
    }
  });

  it("has unique headers within each dataset", () => {
    for (const [name, dataset] of Object.entries(REPORT_DATASETS)) {
      const headers = dataset.columns.map((c) => c.header);
      expect(new Set(headers).size, `${name} has duplicate headers`).toBe(
        headers.length
      );
    }
  });

  it("never exports a lead value or price column", () => {
    // NC G.S. 93A: a lead row has no economic value attached. If this ever
    // fails, someone added per-lead economics and the compliance model broke.
    const headers = LEAD_COLUMNS.map((c) => c.header.toLowerCase()).join(" ");
    expect(headers).not.toContain("value");
    expect(headers).not.toContain("price");
    expect(headers).not.toContain("commission");
    expect(headers).not.toContain("revenue");
  });

  it("exposes price only on the placement dataset, where it is a flat fee", () => {
    const placementHeaders = PLACEMENT_COLUMNS.map((c) => c.header).join(" ");
    expect(placementHeaders).toContain("Flat fee");

    for (const cols of [CLICK_COLUMNS, SUBSCRIBER_COLUMNS, LOOKUP_COLUMNS]) {
      const joined = cols.map((c) => c.header.toLowerCase()).join(" ");
      expect(joined).not.toContain("price");
    }
  });
});

describe("click export", () => {
  it("includes the program and placement so clicks are attributable", () => {
    const row: ClickExportRow = {
      id: 1,
      createdAt: new Date("2026-12-07T12:00:00Z"),
      programSlug: "flood-insurance-quotes",
      programName: "Compare flood insurance quotes",
      placement: "result",
      path: "/lookup",
    };
    const csv = toCsv([row], CLICK_COLUMNS);
    expect(csv).toContain("flood-insurance-quotes");
    expect(csv).toContain("result");
    expect(csv).toContain("/lookup");
  });
});

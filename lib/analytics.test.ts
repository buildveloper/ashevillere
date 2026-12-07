import { describe, expect, it } from "vitest";
import {
  LEAD_SOURCE_LABELS,
  compareWindows,
  leadRollup,
  placementRollup,
  revenueSnapshot,
  subscriberRollup,
  type ClickRow,
  type LeadRow,
  type PlacementRow,
  type SubscriberRow,
} from "./analytics";

const NOW = new Date("2026-12-07T12:00:00Z");
const day = (offset: number) =>
  new Date(NOW.getTime() - offset * 86_400_000);

const lead = (over: Partial<LeadRow> = {}): LeadRow => ({
  createdAt: day(1),
  source: "neighborhood",
  status: "new",
  ...over,
});

const click = (over: Partial<ClickRow> = {}): ClickRow => ({
  createdAt: day(1),
  programSlug: "flood-insurance-quotes",
  placement: "result",
  ...over,
});

const placement = (over: Partial<PlacementRow> = {}): PlacementRow => ({
  name: "Test Placement",
  tier: "featured",
  activeFrom: "2026-12-01",
  activeTo: "2026-12-31",
  priceCents: 25_000,
  ...over,
});

const subscriber = (over: Partial<SubscriberRow> = {}): SubscriberRow => ({
  createdAt: day(1),
  confirmedAt: day(1),
  source: "footer",
  ...over,
});

describe("compareWindows", () => {
  it("reports a positive delta and percentage", () => {
    const c = compareWindows(15, 10, 30);
    expect(c.delta).toBe(5);
    expect(c.changePct).toBe(50);
  });

  it("returns null changePct when the prior window is empty", () => {
    const c = compareWindows(3, 0, 30);
    expect(c.delta).toBe(3);
    expect(c.changePct).toBeNull();
  });

  it("handles a decline", () => {
    const c = compareWindows(4, 10, 30);
    expect(c.delta).toBe(-6);
    expect(c.changePct).toBe(-60);
  });

  it("is all zero for two empty windows", () => {
    const c = compareWindows(0, 0, 7);
    expect(c).toMatchObject({ current: 0, previous: 0, delta: 0, changePct: null });
  });
});

describe("leadRollup", () => {
  it("counts only rows inside the current window", () => {
    const rows = [
      lead({ createdAt: day(1) }),
      lead({ createdAt: day(5) }),
      lead({ createdAt: day(40) }), // prior window
      lead({ createdAt: day(70) }), // out of both
    ];
    const out = leadRollup(rows, NOW, 30);
    expect(out.comparison.current).toBe(2);
    expect(out.comparison.previous).toBe(1);
    expect(out.total).toBe(4);
  });

  it("breaks leads down by source in label order", () => {
    const rows = [
      lead({ source: "guide" }),
      lead({ source: "neighborhood" }),
      lead({ source: "neighborhood" }),
    ];
    const out = leadRollup(rows, NOW, 30);
    expect(out.bySource).toEqual([
      { key: "neighborhood", count: 2 },
      { key: "guide", count: 1 },
    ]);
  });

  it("breaks leads down by status", () => {
    const out = leadRollup(
      [lead({ status: "new" }), lead({ status: "closed" })],
      NOW,
      30
    );
    expect(out.byStatus.map((s) => s.key)).toEqual(["new", "closed"]);
  });

  it("ignores rows with an unrecognized source rather than inventing a bucket", () => {
    const out = leadRollup([lead({ source: "mystery" })], NOW, 30);
    expect(out.bySource).toEqual([]);
    expect(out.comparison.current).toBe(1);
  });

  it("handles an empty input", () => {
    const out = leadRollup([], NOW, 30);
    expect(out.comparison.current).toBe(0);
    expect(out.bySource).toEqual([]);
    expect(out.byStatus).toEqual([]);
  });

  it("labels every source used in the app", () => {
    for (const source of Object.keys(LEAD_SOURCE_LABELS)) {
      expect(LEAD_SOURCE_LABELS[source as keyof typeof LEAD_SOURCE_LABELS]).toBeTruthy();
    }
  });
});

describe("placementRollup", () => {
  it("sums booked flat fees only for active placements", () => {
    const rows = [
      placement({ priceCents: 25_000 }),
      placement({ priceCents: 50_000 }),
      placement({ priceCents: 99_000, activeTo: "2026-01-01" }),
    ];
    expect(placementRollup(rows, NOW).bookedRevenueCents).toBe(75_000);
  });

  it("counts placements expiring within 30 days", () => {
    const rows = [
      placement({ name: "soon", activeTo: "2026-12-20" }),
      placement({ name: "far", activeTo: "2027-06-01" }),
    ];
    const out = placementRollup(rows, NOW);
    expect(out.active).toBe(2);
    expect(out.expiringIn30).toBe(1);
  });

  it("never reports negative revenue", () => {
    expect(placementRollup([placement({ priceCents: -1 })], NOW).bookedRevenueCents).toBe(0);
  });
});

describe("subscriberRollup", () => {
  it("separates confirmed from pending", () => {
    const out = subscriberRollup(
      [
        subscriber({ confirmedAt: day(1) }),
        subscriber({ confirmedAt: null }),
        subscriber({ confirmedAt: null }),
      ],
      NOW,
      30
    );
    expect(out.confirmed).toBe(1);
    expect(out.pending).toBe(2);
    expect(out.total).toBe(3);
  });

  it("counts only confirmations inside the window as current", () => {
    const out = subscriberRollup(
      [
        subscriber({ confirmedAt: day(1) }),
        subscriber({ confirmedAt: day(40) }),
        subscriber({ confirmedAt: day(70) }),
      ],
      NOW,
      30
    );
    expect(out.comparison.current).toBe(1);
    expect(out.comparison.previous).toBe(1);
  });
});

describe("revenueSnapshot", () => {
  it("assembles every section from the same rows", () => {
    const snap = revenueSnapshot(
      {
        leads: [lead(), lead({ source: "guide" }), lead({ createdAt: day(45) })],
        clicks: [click(), click({ placement: "guide" })],
        placements: [placement(), placement({ priceCents: 10_000, activeTo: "2026-01-01" })],
        subscribers: [subscriber(), subscriber({ confirmedAt: null })],
      },
      NOW,
      30
    );

    expect(snap.windowDays).toBe(30);
    expect(snap.leads.current).toBe(2);
    expect(snap.leads.previous).toBe(1);
    expect(snap.clicks.current).toBe(2);
    expect(snap.placements.active).toBe(1);
    expect(snap.placements.bookedRevenueCents).toBe(25_000);
    expect(snap.subscribers.confirmed).toBe(1);
    expect(snap.subscribers.pending).toBe(1);
    expect(snap.leadsBySource.length).toBeGreaterThan(0);
    expect(snap.clicksByProgram.length).toBeGreaterThan(0);
  });

  it("never fabricates a figure — an empty database yields zeros, not nulls", () => {
    const snap = revenueSnapshot(
      { leads: [], clicks: [], placements: [], subscribers: [] },
      NOW,
      30
    );
    expect(snap.leads.current).toBe(0);
    expect(snap.clicks.current).toBe(0);
    expect(snap.placements.bookedRevenueCents).toBe(0);
    expect(snap.subscribers.total).toBe(0);
    expect(snap.leadsBySource).toEqual([]);
  });
});

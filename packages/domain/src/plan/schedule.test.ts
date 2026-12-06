import { describe, expect, it } from "vitest";
import { at, hhmm, lesson } from "../test/clock";
import { generationWindow, planOccurrences, priceOn, splitConflicts } from "./schedule";
import type { Plan } from "./types";

// Saturday 17:00 and Tuesday 18:00, 90 minutes, from Saturday 7 Feb 2026.
const plan: Plan = {
  slots: [{ weekday: 6, startMin: 17 * 60 }, { weekday: 2, startMin: 18 * 60 }],
  durationMin: 90,
  prices: [{ price: 50_000, effectiveFrom: "2026-02-07" }],
  startsOn: "2026-02-07",
  status: "active",
};

describe("planOccurrences (PRD 16.4)", () => {
  it("uses each day's own time over four weeks", () => {
    const list = planOccurrences({ plan, from: "2026-02-07", to: "2026-03-06" });
    expect(list).toHaveLength(8);
    expect(list.slice(0, 2).map((o) => [o.date, hhmm(o.start)])).toEqual([["2026-02-07", "17:00"], ["2026-02-10", "18:00"]]);
  });

  it("does not start before the plan does", () => {
    expect(planOccurrences({ plan, from: "2026-02-01", to: "2026-02-08" })).toHaveLength(1);
  });

  it("skips paused days", () => {
    const paused: Plan = { ...plan, status: "paused", pause: { from: "2026-02-14", to: "2026-02-21" } };
    const dates = planOccurrences({ plan: paused, from: "2026-02-07", to: "2026-02-28" }).map((o) => o.date);
    expect(dates).toEqual(["2026-02-07", "2026-02-10", "2026-02-24", "2026-02-28"]);
  });

  it("prices each lesson by its date (example: 60,000 from 1 March)", () => {
    const changed: Plan = { ...plan, prices: [...plan.prices, { price: 60_000, effectiveFrom: "2026-03-01" }] };
    expect(priceOn(changed, "2026-02-28")).toBe(50_000);
    expect(priceOn(changed, "2026-03-01")).toBe(60_000);
    const prices = planOccurrences({ plan: changed, from: "2026-02-24", to: "2026-03-07" }).map((o) => o.price);
    expect(prices).toEqual([50_000, 50_000, 60_000, 60_000]);
  });
});

describe("splitConflicts", () => {
  it("drops lessons that clash with the teacher (with gap) or the child (without)", () => {
    const wanted = planOccurrences({ plan, from: "2026-02-07", to: "2026-02-10" });
    const result = splitConflicts(wanted, {
      teacherLessons: [lesson("2026-02-07", "18:30", 60)],
      studentLessons: [lesson("2026-02-10", "17:00", 60)],
      gapMin: 15,
    });
    expect(result.conflicts.map((o) => o.date)).toEqual(["2026-02-07"]);
    // The child's 17:00–18:00 lesson ends exactly when the plan's starts: no clash, no gap for children.
    expect(result.ok.map((o) => o.start)).toEqual([at("2026-02-10", "18:00")]);
  });
});

describe("generationWindow (stakeholder acceptance 1 and 4)", () => {
  const offer: Plan = { ...plan, startsOn: "2026-12-12", prices: [{ price: 50_000, effectiveFrom: "2026-12-12" }] };

  it("creates exactly 8 lessons for Saturday + Tuesday from 12 Dec", () => {
    const dates = planOccurrences({ plan: offer, ...generationWindow(offer, "2026-12-06") }).map((o) => o.date);
    expect(dates).toEqual(["2026-12-12", "2026-12-15", "2026-12-19", "2026-12-22", "2026-12-26", "2026-12-29", "2027-01-02", "2027-01-05"]);
  });

  it("keeps 28 days ahead once the plan has started", () => {
    expect(generationWindow(offer, "2026-12-20")).toEqual({ from: "2026-12-20", to: "2027-01-16" });
  });
});

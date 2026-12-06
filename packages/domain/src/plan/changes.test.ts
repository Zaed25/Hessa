import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { acceptOffer, changePrice, effectiveStatus, endPlan, pausePlan, previewPriceChange, validateOffer } from "./changes";
import type { Plan } from "./types";

const plan: Plan = {
  slots: [{ weekday: 6, startMin: 17 * 60 }],
  durationMin: 90,
  prices: [{ price: 50_000, effectiveFrom: "2026-02-07" }],
  startsOn: "2026-02-07",
  status: "offered",
  offeredAt: at("2026-02-05", "10:00"),
};
const active: Plan = { ...plan, status: "active" };
const NOW = at("2026-02-20", "09:00");

describe("offers", () => {
  it("validates slots, start date and price", () => {
    const check = (p: Partial<Plan>, today = "2026-02-05") => validateOffer({ plan: { ...plan, ...p }, today });
    expect(check({}).ok).toBe(true);
    expect(check({}, "2026-02-07").ok).toBe(true);
    expect(check({}, "2026-02-08")).toEqual({ ok: false, error: "starts_in_past" });
    expect(check({ slots: [] })).toEqual({ ok: false, error: "no_slots" });
    for (const startMin of [17 * 60 + 5, 1440, -15]) {
      expect(check({ slots: [{ weekday: 6, startMin }] })).toEqual({ ok: false, error: "slot_invalid" });
    }
    expect(check({ prices: [{ price: 0, effectiveFrom: "2026-02-07" }] })).toEqual({ ok: false, error: "price_invalid" });
  });

  it("accepts within 72 hours only, and never an offer without a send time", () => {
    expect(acceptOffer(plan, at("2026-02-08", "09:59")).ok).toBe(true);
    expect(acceptOffer(plan, at("2026-02-08", "10:00"))).toEqual({ ok: false, error: "offer_expired" });
    expect(acceptOffer({ ...plan, offeredAt: undefined }, at("2026-02-06", "10:00"))).toEqual({ ok: false, error: "invalid_state" });
    expect(acceptOffer(active, at("2026-02-06", "10:00"))).toEqual({ ok: false, error: "invalid_state" });
  });
});

describe("price changes (PRD 16.4, 18)", () => {
  const change = (input: Partial<Parameters<typeof changePrice>[0]>) =>
    changePrice({ plan: active, price: 60_000, effectiveFrom: "2026-03-01", now: NOW, by: "teacher", ...input });

  it("starts tomorrow at the earliest", () => {
    expect(change({ effectiveFrom: "2026-02-20" })).toEqual({ ok: false, error: "effective_too_soon" });
    expect(change({ effectiveFrom: "2026-02-21" }).ok).toBe(true);
  });

  it("is the teacher's, on a running plan, with a valid price", () => {
    expect(change({ by: "family" })).toEqual({ ok: false, error: "not_allowed" });
    for (const status of ["ended", "declined", "expired", "offered"] as const) {
      expect(change({ plan: { ...active, status } })).toEqual({ ok: false, error: "invalid_state" });
    }
    expect(change({ plan: { ...active, status: "paused" } }).ok).toBe(true);
    expect(change({ price: 0 })).toEqual({ ok: false, error: "price_invalid" });
  });

  it("replaces a price already set for the same date", () => {
    const first = change({});
    const again = first.ok ? changePrice({ plan: first.value, price: 65_000, effectiveFrom: "2026-03-01", now: NOW, by: "teacher" }) : first;
    expect(again.ok && again.value.prices).toEqual([{ price: 50_000, effectiveFrom: "2026-02-07" }, { price: 65_000, effectiveFrom: "2026-03-01" }]);
  });

  it("previews which booked lessons change (PRD example: 6 lessons)", () => {
    const lessons = [
      { start: at("2026-02-28", "17:00"), price: 50_000, status: "done" },
      { start: at("2026-02-28", "17:00"), price: 50_000, status: "scheduled" },
      ...[1, 3, 7, 10, 14, 17].map((d) => ({ start: at(`2026-03-${String(d).padStart(2, "0")}`, "17:00"), price: 50_000, status: "scheduled" })),
    ];
    expect(previewPriceChange({ lessons, effectiveFrom: "2026-03-01", newPrice: 60_000 })).toEqual({ count: 6, first: at("2026-03-01", "17:00"), oldPrice: 50_000 });
  });
});

describe("pause and end", () => {
  it("pauses an active plan for up to 60 days", () => {
    expect(pausePlan({ plan: active, from: "2026-05-01", to: "2026-06-29" }).ok).toBe(true);
    expect(pausePlan({ plan: active, from: "2026-05-01", to: "2026-06-30" })).toEqual({ ok: false, error: "pause_too_long" });
    expect(pausePlan({ plan: active, from: "2026-05-02", to: "2026-05-01" })).toEqual({ ok: false, error: "pause_invalid" });
    expect(pausePlan({ plan, from: "2026-05-01", to: "2026-05-02" })).toEqual({ ok: false, error: "invalid_state" });
  });

  it("counts as paused only inside the pause", () => {
    const paused = pausePlan({ plan: active, from: "2026-05-01", to: "2026-05-14" });
    if (!paused.ok) throw new Error(paused.error);
    expect(effectiveStatus(paused.value, "2026-04-30")).toBe("active");
    expect(effectiveStatus(paused.value, "2026-05-01")).toBe("paused");
    expect(effectiveStatus(paused.value, "2026-05-14")).toBe("paused");
    expect(effectiveStatus(paused.value, "2026-05-15")).toBe("active");
  });

  it("ends an active or paused plan only", () => {
    expect(endPlan(active).ok).toBe(true);
    expect(endPlan({ ...active, status: "paused" }).ok).toBe(true);
    expect(endPlan(plan)).toEqual({ ok: false, error: "invalid_state" });
  });
});

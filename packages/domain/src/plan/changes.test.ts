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

describe("plan offers and changes", () => {
  it("validates an offer", () => {
    expect(validateOffer({ plan, today: "2026-02-05" }).ok).toBe(true);
    expect(validateOffer({ plan: { ...plan, slots: [] }, today: "2026-02-05" })).toEqual({ ok: false, error: "no_slots" });
    expect(validateOffer({ plan: { ...plan, slots: [{ weekday: 6, startMin: 17 * 60 + 5 }] }, today: "2026-02-05" })).toEqual({ ok: false, error: "slot_invalid" });
    expect(validateOffer({ plan, today: "2026-02-08" })).toEqual({ ok: false, error: "starts_in_past" });
  });

  it("accepts within 72 hours only", () => {
    expect(acceptOffer(plan, at("2026-02-08", "09:59")).ok).toBe(true);
    expect(acceptOffer(plan, at("2026-02-08", "10:00"))).toEqual({ ok: false, error: "offer_expired" });
  });

  it("starts a price change tomorrow at the earliest", () => {
    const active = { ...plan, status: "active" as const };
    expect(changePrice({ plan: active, price: 60_000, effectiveFrom: "2026-02-20", now: at("2026-02-20", "09:00") })).toEqual({ ok: false, error: "effective_too_soon" });
    const result = changePrice({ plan: active, price: 60_000, effectiveFrom: "2026-03-01", now: at("2026-02-20", "09:00") });
    expect(result.ok && result.value.prices).toHaveLength(2);
  });

  it("previews which scheduled lessons change price (PRD example)", () => {
    const lessons = [
      { start: at("2026-02-28", "17:00"), price: 50_000, status: "done" },
      { start: at("2026-02-28", "17:00"), price: 50_000, status: "scheduled" },
      ...[1, 3, 7, 10, 14, 17].map((d) => ({ start: at(`2026-03-${String(d).padStart(2, "0")}`, "17:00"), price: 50_000, status: "scheduled" })),
    ];
    expect(previewPriceChange({ lessons, effectiveFrom: "2026-03-01", newPrice: 60_000 })).toEqual({
      count: 6, first: at("2026-03-01", "17:00"), oldPrice: 50_000,
    });
  });

  it("pauses up to 60 days and resumes by itself", () => {
    const active = { ...plan, status: "active" as const };
    expect(pausePlan({ plan: active, from: "2026-05-01", to: "2026-06-29" }).ok).toBe(true);
    expect(pausePlan({ plan: active, from: "2026-05-01", to: "2026-06-30" })).toEqual({ ok: false, error: "pause_too_long" });
    const paused = pausePlan({ plan: active, from: "2026-05-01", to: "2026-05-14" });
    expect(paused.ok && effectiveStatus(paused.value, "2026-05-14")).toBe("paused");
    expect(paused.ok && effectiveStatus(paused.value, "2026-05-15")).toBe("active");
  });

  it("ends an active or paused plan only", () => {
    expect(endPlan({ ...plan, status: "active" }).ok).toBe(true);
    expect(endPlan(plan)).toEqual({ ok: false, error: "invalid_state" });
  });
});

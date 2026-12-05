import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { chargeFor, lateFee, previewFamilyCancellation } from "./fees";

describe("lesson fees (PRD 16.5, price 50,000, policy half)", () => {
  const base = { price: 50_000, policy: "half" as const };

  it("charges per outcome", () => {
    expect(chargeFor({ ...base, status: "done" })).toBe(50_000);
    expect(chargeFor({ ...base, status: "student_absent" })).toBe(25_000);
    expect(chargeFor({ ...base, status: "cancelled_late" })).toBe(25_000);
    expect(chargeFor({ ...base, status: "cancelled" })).toBe(0);
    expect(chargeFor({ ...base, status: "teacher_cancelled" })).toBe(0);
    expect(chargeFor({ ...base, status: "scheduled" })).toBe(0);
  });

  it("applies each policy and rounds an uneven half down", () => {
    expect(lateFee(50_000, "none")).toBe(0);
    expect(lateFee(50_000, "full")).toBe(50_000);
    expect(lateFee(45_001, "half")).toBe(22_500);
  });

  it("previews a family cancellation 10 hours before as late (acceptance 10)", () => {
    const preview = previewFamilyCancellation({ ...base, lessonStart: at("2026-12-12", "17:00"), cancelAt: at("2026-12-12", "07:00") });
    expect(preview).toEqual({ status: "cancelled_late", fee: 25_000 });
  });

  it("treats exactly 24 hours before as on time", () => {
    const preview = previewFamilyCancellation({ ...base, lessonStart: at("2026-12-12", "17:00"), cancelAt: at("2026-12-11", "17:00") });
    expect(preview).toEqual({ status: "cancelled", fee: 0 });
  });
});

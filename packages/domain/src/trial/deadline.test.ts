import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { trial } from "../test/trial-fixture";
import { currentDeadline, replyDeadline } from "./deadline";

describe("reply deadline (PRD 16.3)", () => {
  it("is 2 hours before a same-day lesson when that comes first", () => {
    expect(replyDeadline(at("2026-12-12", "10:00"), at("2026-12-12", "16:00"))).toBe(at("2026-12-12", "14:00"));
  });

  it("is 12 hours after asking for a lesson days away", () => {
    expect(replyDeadline(at("2026-12-12", "10:00"), at("2026-12-15", "16:00"))).toBe(at("2026-12-12", "22:00"));
  });

  it("runs the family's clock against the earliest offered time", () => {
    const countered = trial({
      status: "countered",
      counteredAt: at("2026-12-12", "11:00"),
      counterOptions: [at("2026-12-12", "15:00"), at("2026-12-14", "17:00")],
    });
    expect(currentDeadline(countered)).toBe(at("2026-12-12", "13:00"));
  });

  it("has no deadline once closed", () => {
    expect(currentDeadline(trial({ status: "confirmed" }))).toBeUndefined();
  });
});

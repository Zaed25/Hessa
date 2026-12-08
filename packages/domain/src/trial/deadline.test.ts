import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { trial } from "../test/trial-fixture";
import { closesAt, familyShouldNudge, teacherShouldBeReminded } from "./deadline";

describe("no reply clocks (PRD §19.3)", () => {
  it("keeps a request open until the asked time, however long the teacher takes", () => {
    const pending = trial({ sentAt: at("2026-12-12", "10:00"), proposedStart: at("2026-12-15", "16:00") });
    expect(closesAt(pending)).toBe(at("2026-12-15", "16:00"));
  });

  it("keeps the teacher's offered time open until it passes", () => {
    const countered = trial({ status: "countered", counteredAt: at("2026-12-12", "11:00"), counterOptions: [at("2026-12-14", "17:00")] });
    expect(closesAt(countered)).toBe(at("2026-12-14", "17:00"));
  });

  it("closes a request waiting for the guardian at the asked time, and nudges no one meanwhile (PRD §20)", () => {
    const waiting = trial({ status: "awaiting_guardian", sentAt: at("2026-12-12", "10:00"), proposedStart: at("2026-12-15", "16:00") });
    expect(closesAt(waiting)).toBe(at("2026-12-15", "16:00"));
    expect(teacherShouldBeReminded(waiting, at("2026-12-14", "10:00"))).toBe(false);
    expect(familyShouldNudge(waiting, at("2026-12-14", "10:00"))).toBe(false);
  });

  it("has nothing to close once answered", () => {
    expect(closesAt(trial({ status: "confirmed" }))).toBeUndefined();
  });

  it("reminds the teacher after 6 hours and tells the family after 24", () => {
    const pending = trial({ sentAt: at("2026-12-12", "10:00") });
    expect(teacherShouldBeReminded(pending, at("2026-12-12", "15:59"))).toBe(false);
    expect(teacherShouldBeReminded(pending, at("2026-12-12", "16:00"))).toBe(true);
    expect(familyShouldNudge(pending, at("2026-12-13", "09:59"))).toBe(false);
    expect(familyShouldNudge(pending, at("2026-12-13", "10:00"))).toBe(true);
    expect(familyShouldNudge(trial({ status: "confirmed", sentAt: at("2026-12-12", "10:00") }), at("2026-12-14", "10:00"))).toBe(false);
  });
});

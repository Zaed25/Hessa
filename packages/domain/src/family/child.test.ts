import { describe, expect, it } from "vitest";
import { canArchive, CHILD_RULES, validateChild } from "./child";

describe("adding or editing a child (G2)", () => {
  it("cleans the name and keeps the grade and area", () => {
    expect(validateChild({ name: "  سلمى   الحلبي ", gradeId: "g9", areaId: "mezzeh" })).toEqual({ ok: true, value: { name: "سلمى الحلبي", gradeId: "g9", areaId: "mezzeh" } });
  });
  it("needs a name, a grade and an area", () => {
    expect(validateChild({ name: "  ", gradeId: "g9", areaId: "mezzeh" })).toEqual({ ok: false, error: "name_required" });
    expect(validateChild({ name: "سلمى", gradeId: "", areaId: "mezzeh" })).toEqual({ ok: false, error: "grade_required" });
    expect(validateChild({ name: "سلمى", gradeId: "g9", areaId: "" })).toEqual({ ok: false, error: "area_required" });
  });
  it("refuses a name longer than the limit", () => {
    expect(validateChild({ name: "ا".repeat(CHILD_RULES.maxNameLength + 1), gradeId: "g9", areaId: "mezzeh" })).toEqual({ ok: false, error: "name_too_long" });
    expect(validateChild({ name: "ا".repeat(CHILD_RULES.maxNameLength), gradeId: "g9", areaId: "mezzeh" }).ok).toBe(true);
  });
});

describe("archiving a child", () => {
  const clear = { runningPlans: 0, openRequests: 0, upcomingLessons: 0, openBalances: 0 };
  it("is allowed once nothing ties the child to a teacher", () => {
    expect(canArchive(clear)).toEqual({ ok: true, value: true });
  });
  it("waits for a running plan to end", () => {
    expect(canArchive({ ...clear, runningPlans: 1, upcomingLessons: 3 })).toEqual({ ok: false, error: "plan_running" });
  });
  it("waits for an open request, booked lessons and an open balance", () => {
    expect(canArchive({ ...clear, openRequests: 1 })).toEqual({ ok: false, error: "request_open" });
    expect(canArchive({ ...clear, upcomingLessons: 1 })).toEqual({ ok: false, error: "lessons_booked" });
    expect(canArchive({ ...clear, openBalances: 1 })).toEqual({ ok: false, error: "balance_open" });
  });
});

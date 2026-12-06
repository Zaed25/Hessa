import { describe, expect, it } from "vitest";
import { at, hhmm, lesson } from "../test/clock";
import { toLocal } from "../time/damascus";
import { computeFreeSlots, firstFreeSlot, isSlotFree } from "./free-slots";
import type { SlotQuery } from "./types";

// 2026-12-12 is a Saturday (weekday 6).
const SAT = "2026-12-12";

function query(overrides: Partial<SlotQuery> = {}): SlotQuery {
  return {
    schedule: { windows: [{ weekday: 6, startMin: 16 * 60, endMin: 21 * 60 }], exceptions: [], gapMin: 15 },
    teacherLessons: [lesson(SAT, "17:00", 90)],
    studentLessons: [],
    durationMin: 60,
    now: at("2026-12-10", "09:00"),
    ...overrides,
  };
}

const onDate = (slots: number[], date: string) => slots.filter((s) => toLocal(s).date === date).map(hhmm);

describe("computeFreeSlots (PRD 16.2 example)", () => {
  it("keeps the 15-minute gap around a confirmed lesson", () => {
    expect(onDate(computeFreeSlots(query()), SAT)).toEqual(["18:45", "19:00", "19:15", "19:30", "19:45", "20:00"]);
  });

  it("returns the first free time for the search card", () => {
    expect(hhmm(firstFreeSlot(query())!)).toBe("18:45");
  });

  it("offers nothing less than 3 hours from now", () => {
    const slots = computeFreeSlots(query({ teacherLessons: [], now: at(SAT, "13:00") }));
    expect(onDate(slots, SAT)[0]).toBe("16:00");
    const later = computeFreeSlots(query({ teacherLessons: [], now: at(SAT, "13:30") }));
    expect(onDate(later, SAT)[0]).toBe("16:30");
  });

  it("offers a start exactly 28 days ahead, and nothing after", () => {
    const now = at("2026-12-12", "16:00");
    const slots = computeFreeSlots(query({ teacherLessons: [], now }));
    expect(slots).toContain(at("2027-01-09", "16:00"));
    expect(slots).not.toContain(at("2027-01-09", "16:15"));
  });

  it("refuses a start 2h45 from now", () => {
    expect(isSlotFree(query({ teacherLessons: [], now: at(SAT, "13:15") }), at(SAT, "16:00"))).toBe(false);
  });

  it("aligns starts to the clock when a window starts off the grid", () => {
    const schedule = { ...query().schedule, windows: [{ weekday: 6 as const, startMin: 16 * 60 + 10, endMin: 18 * 60 }] };
    expect(onDate(computeFreeSlots(query({ schedule, teacherLessons: [] })), SAT)[0]).toBe("16:15");
  });

  it("allows a lesson right after the child's other lesson", () => {
    expect(isSlotFree(query({ teacherLessons: [], studentLessons: [lesson(SAT, "16:00", 60)] }), at(SAT, "17:00"))).toBe(true);
  });

  it("skips times blocked by an exception", () => {
    const schedule = { ...query().schedule, exceptions: [{ date: SAT, startMin: 19 * 60, endMin: 21 * 60 }] };
    expect(onDate(computeFreeSlots(query({ schedule })), SAT)).toEqual([]);
  });

  it("blocks a whole day when the exception has no hours", () => {
    const schedule = { ...query().schedule, exceptions: [{ date: SAT }] };
    expect(onDate(computeFreeSlots(query({ schedule, teacherLessons: [] })), SAT)).toEqual([]);
  });

  it("stops at the teacher's daily maximum", () => {
    const schedule = { ...query().schedule, maxLessonsPerDay: 1 };
    expect(onDate(computeFreeSlots(query({ schedule })), SAT)).toEqual([]);
  });

  it("avoids the child's lessons with other teachers, without a gap", () => {
    const slots = computeFreeSlots(query({ teacherLessons: [], studentLessons: [lesson(SAT, "16:00", 60)] }));
    expect(onDate(slots, SAT)[0]).toBe("17:00");
  });

  it("isSlotFree re-checks one start time at acceptance", () => {
    expect(isSlotFree(query(), at(SAT, "18:45"))).toBe(true);
    expect(isSlotFree(query(), at(SAT, "18:30"))).toBe(false);
  });
});

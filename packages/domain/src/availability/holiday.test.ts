import { describe, expect, it } from "vitest";
import { fromLocal } from "../time/damascus";
import { HOUR_MS } from "../time/units";
import { isLateNotice, isOnHoliday, lessonsHitByHoliday, lessonsOutsideHours, validateHoliday } from "./holiday";

// Monday 8 Dec 2026, 10:00 Damascus.
const now = fromLocal("2026-12-08", 600);
const lesson = (id: string, date: string, startMin: number) => ({
  id, status: "scheduled", start: fromLocal(date, startMin), end: fromLocal(date, startMin + 60),
});

describe("adding a day off (T4)", () => {
  it("accepts today or later, whole day or a part of it", () => {
    expect(validateHoliday({ exception: { date: "2026-12-10" }, existing: [], now }).ok).toBe(true);
    expect(validateHoliday({ exception: { date: "2026-12-08", startMin: 960, endMin: 1140 }, existing: [], now }).ok).toBe(true);
  });
  it("refuses a past date, bad hours, or a day already off", () => {
    expect(validateHoliday({ exception: { date: "2026-12-07" }, existing: [], now })).toEqual({ ok: false, error: "date_past" });
    expect(validateHoliday({ exception: { date: "2026-12-10", startMin: 1140, endMin: 960 }, existing: [], now })).toEqual({ ok: false, error: "hours_invalid" });
    expect(validateHoliday({ exception: { date: "2026-12-10", startMin: 960, endMin: 1080 }, existing: [{ date: "2026-12-10" }], now })).toEqual({ ok: false, error: "already_off" });
  });
});

describe("what a day off cancels", () => {
  const lessons = [
    lesson("a", "2026-12-10", 960),
    { ...lesson("b", "2026-12-10", 1080), status: "teacher_cancelled" },
    lesson("c", "2026-12-11", 960),
    lesson("d", "2026-12-08", 540),
  ];
  it("lists only booked lessons on it that haven't started", () => {
    expect(lessonsHitByHoliday({ exception: { date: "2026-12-10" }, lessons, now }).map((l) => l.id)).toEqual(["a"]);
    expect(lessonsHitByHoliday({ exception: { date: "2026-12-08" }, lessons, now })).toEqual([]);
  });
  it("only touches the hours taken off", () => {
    expect(lessonsHitByHoliday({ exception: { date: "2026-12-10", startMin: 1020, endMin: 1200 }, lessons, now })).toEqual([]);
  });
  it("holds less than 48 hours' notice against the teacher, not more", () => {
    expect(isLateNotice({ lessonStart: now + 47 * HOUR_MS, now })).toBe(true);
    expect(isLateNotice({ lessonStart: now + 48 * HOUR_MS, now })).toBe(false);
  });
  it("keeps the nightly plan job from booking a day off again", () => {
    const l = lesson("e", "2026-12-15", 960);
    expect(isOnHoliday({ lesson: l, exceptions: [{ date: "2026-12-15" }] })).toBe(true);
    expect(isOnHoliday({ lesson: l, exceptions: [{ date: "2026-12-15", startMin: 1080 }] })).toBe(false);
  });
});

describe("changing the weekly hours", () => {
  it("keeps booked lessons and lists the ones now outside the hours", () => {
    // 10 Dec 2026 is a Thursday (4); 11 Dec a Friday (5).
    const lessons = [lesson("in", "2026-12-10", 960), lesson("late", "2026-12-10", 1230), lesson("fri", "2026-12-11", 960)];
    const windows = [{ weekday: 4 as const, startMin: 900, endMin: 1260 }];
    expect(lessonsOutsideHours({ windows, lessons, now }).map((l) => l.id)).toEqual(["late", "fri"]);
  });
});

describe("Damascus date edges", () => {
  it("puts a 00:30 lesson on its Damascus day, though it is the previous day in UTC", () => {
    const early = lesson("early", "2026-12-10", 30);
    expect(new Date(early.start).toISOString().slice(0, 10)).toBe("2026-12-09");
    expect(lessonsHitByHoliday({ exception: { date: "2026-12-10" }, lessons: [early], now }).map((l) => l.id)).toEqual(["early"]);
    expect(lessonsHitByHoliday({ exception: { date: "2026-12-09" }, lessons: [early], now })).toEqual([]);
  });
  it("keeps a lesson ending right at the end of the hours inside them", () => {
    const windows = [{ weekday: 4 as const, startMin: 900, endMin: 1020 }];
    expect(lessonsOutsideHours({ windows, lessons: [lesson("edge", "2026-12-10", 960)], now })).toEqual([]);
  });
  it("lists a lesson that runs past midnight as outside the hours", () => {
    const windows = [{ weekday: 4 as const, startMin: 0, endMin: 1440 }];
    const late = lesson("midnight", "2026-12-10", 1410);
    expect(lessonsOutsideHours({ windows, lessons: [late], now }).map((l) => l.id)).toEqual(["midnight"]);
  });
});

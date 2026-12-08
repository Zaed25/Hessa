import { describe, expect, it } from "vitest";
import { defaultTrialPrice, setupMissing, validateOffering, validatePlaces, weeklyHours } from "./setup";

const maths = { subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home" as const], price: 600, durationMin: 90 };

describe("a teacher's subject and price", () => {
  it("takes half the price as the trial, rounded down to 25", () => {
    expect(defaultTrialPrice(600)).toBe(300);
    expect(defaultTrialPrice(450)).toBe(225);
    expect(defaultTrialPrice(130)).toBe(50);
    expect(defaultTrialPrice(40)).toBe(25);
    expect(defaultTrialPrice(20)).toBe(20);
    expect(validateOffering(maths)).toEqual({ ok: true, value: { ...maths, trialPrice: 300, trialDurationMin: 60 } });
  });
  it("keeps a free trial when the teacher asks for one", () => {
    expect(validateOffering({ ...maths, trialPrice: 0 }).ok && validateOffering({ ...maths, trialPrice: 0 })).toMatchObject({ value: { trialPrice: 0 } });
  });
  it("needs a subject, grades, a place, a whole price and a known length", () => {
    expect(validateOffering({ ...maths, subjectId: "" })).toEqual({ ok: false, error: "subject_required" });
    expect(validateOffering({ ...maths, gradeIds: [] })).toEqual({ ok: false, error: "grades_required" });
    expect(validateOffering({ ...maths, modes: [] })).toEqual({ ok: false, error: "modes_required" });
    expect(validateOffering({ ...maths, price: 0 })).toEqual({ ok: false, error: "price_invalid" });
    expect(validateOffering({ ...maths, price: 12.5 })).toEqual({ ok: false, error: "price_invalid" });
    expect(validateOffering({ ...maths, durationMin: 50 })).toEqual({ ok: false, error: "duration_invalid" });
    expect(validateOffering({ ...maths, trialPrice: 700 })).toEqual({ ok: false, error: "price_invalid" });
  });
});

describe("where the teacher teaches", () => {
  it("needs their own area for lessons at home, and areas they travel to for the student's", () => {
    expect(validatePlaces({ modes: ["teacher_home"], serviceAreaIds: [] })).toEqual({ ok: false, error: "home_area_required" });
    expect(validatePlaces({ modes: ["student_home"], serviceAreaIds: [] })).toEqual({ ok: false, error: "service_areas_required" });
    expect(validatePlaces({ modes: ["student_home"], serviceAreaIds: ["mezzeh", "malki"] })).toEqual({ ok: true, value: { homeAreaId: "mezzeh", serviceAreaIds: ["mezzeh", "malki"] } });
  });
  it("needs nothing for online only", () => {
    expect(validatePlaces({ modes: ["online"], serviceAreaIds: ["mezzeh"] })).toEqual({ ok: true, value: { homeAreaId: "", serviceAreaIds: [] } });
  });
});

describe("weekly hours from the quick setup", () => {
  it("gives the same range on each chosen day", () => {
    expect(weeklyHours({ days: [6, 1], startMin: 960, endMin: 1260, lessonMin: 60 })).toEqual({ ok: true, value: [
      { weekday: 1, startMin: 960, endMin: 1260 }, { weekday: 6, startMin: 960, endMin: 1260 },
    ] });
  });
  it("needs at least one day, and an end after the start", () => {
    expect(weeklyHours({ days: [], startMin: 960, endMin: 1260, lessonMin: 60 })).toEqual({ ok: false, error: "days_required" });
    expect(weeklyHours({ days: [1], startMin: 1260, endMin: 960, lessonMin: 60 })).toEqual({ ok: false, error: "hours_invalid" });
    expect(weeklyHours({ days: [1], startMin: 960.5, endMin: 1260, lessonMin: 60 })).toEqual({ ok: false, error: "hours_invalid" });
  });
  it("accepts the day's last minute, but refuses a range shorter than one lesson", () => {
    expect(weeklyHours({ days: [1], startMin: 1320, endMin: 1440, lessonMin: 90 }).ok).toBe(true);
    expect(weeklyHours({ days: [1], startMin: 960, endMin: 990, lessonMin: 60 })).toEqual({ ok: false, error: "hours_too_short" });
  });
});

describe("what's left before families can find the teacher", () => {
  const fresh = { offeringModes: [], homeAreaId: "", serviceAreaIds: [], windows: 0 };
  it("asks for everything from a new teacher, in order", () => {
    expect(setupMissing(fresh)).toEqual(["offering", "hours"]);
    expect(setupMissing({ ...fresh, offeringModes: [["student_home"]] })).toEqual(["places", "hours"]);
  });
  it("is done once subject, places and hours are in", () => {
    expect(setupMissing({ offeringModes: [["student_home"]], homeAreaId: "mezzeh", serviceAreaIds: ["mezzeh"], windows: 5 })).toEqual([]);
  });
});

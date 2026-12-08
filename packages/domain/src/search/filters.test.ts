import { describe, expect, it } from "vitest";
import { activeFilterCount, applyFilters, isNarrowed } from "./filters";
import type { LessonMode } from "./match";

const teacher = { gender: "female" as const, verifiedIdentity: true, verifiedDegree: false };
const modes: LessonMode[] = ["teacher_home", "online"];
const run = (filters: Parameters<typeof applyFilters>[0]["filters"], t = teacher) => applyFilters({ teacher: t, price: 400, modes, filters });

describe("search filters (PRD 16.9)", () => {
  it("lets everyone through when nothing is set", () => {
    expect(run({})).toEqual(modes);
  });
  it("drops a teacher above the price, keeps one at it", () => {
    expect(run({ maxPrice: 350 })).toEqual([]);
    expect(run({ maxPrice: 400 })).toEqual(modes);
  });
  it("filters by the teacher's gender", () => {
    expect(run({ gender: "male" })).toEqual([]);
    expect(run({ gender: "female" })).toEqual(modes);
  });
  it("keeps only verified teachers when asked: identity or degree counts", () => {
    expect(run({ verifiedOnly: true })).toEqual(modes);
    expect(run({ verifiedOnly: true }, { ...teacher, verifiedIdentity: false })).toEqual([]);
  });
  it("keeps only the places the family picked, and drops the teacher if none is left", () => {
    expect(run({ modes: ["online"] })).toEqual(["online"]);
    expect(run({ modes: ["student_home"] })).toEqual([]);
  });
  it("knows when there is something to widen", () => {
    expect(isNarrowed({})).toBe(false);
    expect(isNarrowed({ modes: [] })).toBe(false);
    expect(isNarrowed({ verifiedOnly: false })).toBe(false);
    expect(isNarrowed({ maxPrice: 500 })).toBe(true);
  });
  it("needs every filter to pass when several are on", () => {
    expect(run({ gender: "female", modes: ["online"], maxPrice: 400, verifiedOnly: true })).toEqual(["online"]);
    expect(run({ gender: "female", modes: ["online"], maxPrice: 399 })).toEqual([]);
  });
  it("counts the filters that are on", () => {
    expect(activeFilterCount({ modes: [], verifiedOnly: false })).toBe(0);
    expect(activeFilterCount({ modes: ["online", "teacher_home"], gender: "male", maxPrice: 0 })).toBe(3);
  });
});

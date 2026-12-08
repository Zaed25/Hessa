import { describe, expect, it } from "vitest";
import { matchingModes } from "./match";

const offering = { subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home", "online"] as const };
const teacher = { serviceAreaIds: ["mezzeh"] };

describe("matchingModes", () => {
  it("keeps home visits only inside the teacher's areas", () => {
    expect(matchingModes({ offering: { ...offering, modes: [...offering.modes] }, teacher, need: { subjectId: "math", gradeId: "bac-sci", areaId: "mezzeh" } })).toEqual(["student_home", "online"]);
    expect(matchingModes({ offering: { ...offering, modes: [...offering.modes] }, teacher, need: { subjectId: "math", gradeId: "bac-sci", areaId: "rukn" } })).toEqual(["online"]);
  });

  it("matches nothing for another subject or grade", () => {
    const o = { ...offering, modes: [...offering.modes] };
    expect(matchingModes({ offering: o, teacher, need: { subjectId: "physics", gradeId: "bac-sci", areaId: "mezzeh" } })).toEqual([]);
    expect(matchingModes({ offering: o, teacher, need: { subjectId: "math", gradeId: "g9", areaId: "mezzeh" } })).toEqual([]);
  });

  it("always allows lessons at the teacher's place", () => {
    const o = { subjectId: "math", gradeIds: ["g9"], modes: ["teacher_home" as const] };
    expect(matchingModes({ offering: o, teacher: { serviceAreaIds: [] }, need: { subjectId: "math", gradeId: "g9", areaId: "rukn" } })).toEqual(["teacher_home"]);
  });
});

describe("a paused subject", () => {
  it("never matches a search", () => {
    const offering = { subjectId: "math", gradeIds: ["g9"], modes: ["online" as const], paused: true };
    expect(matchingModes({ offering, teacher: { serviceAreaIds: [] }, need: { subjectId: "math", gradeId: "g9", areaId: "mezzeh" } })).toEqual([]);
  });
});

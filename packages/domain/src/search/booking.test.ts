import { describe, expect, it } from "vitest";
import { actsFor, canBookOffering } from "./booking";

const offering = { subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home" as const, "online" as const] };
const teacher = { serviceAreaIds: ["mezzeh"] };
const child = { id: "s1", guardianId: "g1", gradeId: "bac-sci", areaId: "rukn" };
const g1 = { role: "guardian" as const, id: "g1" };

describe("canBookOffering", () => {
  it("refuses a home visit outside the teacher's areas, allows online", () => {
    expect(canBookOffering({ offering, teacher, child, actor: g1, mode: "student_home" })).toEqual({ ok: false, error: "mode_not_allowed" });
    expect(canBookOffering({ offering, teacher, child, actor: g1, mode: "online" }).ok).toBe(true);
  });

  it("refuses a grade the teacher does not teach", () => {
    expect(canBookOffering({ offering, teacher, child: { ...child, gradeId: "g9" }, actor: g1, mode: "online" })).toEqual({ ok: false, error: "offering_mismatch" });
  });

  it("refuses someone else's child", () => {
    expect(canBookOffering({ offering, teacher, child, actor: { role: "guardian", id: "g2" }, mode: "online" })).toEqual({ ok: false, error: "not_your_child" });
  });
});

describe("booking a paused subject", () => {
  it("is refused with its own reason", () => {
    const offering = { subjectId: "math", gradeIds: ["g9"], modes: ["online" as const], paused: true };
    const child = { id: "s1", gradeId: "g9", areaId: "mezzeh", guardianId: "g-1" };
    expect(canBookOffering({ offering, teacher: { serviceAreaIds: [] }, child, actor: { role: "guardian", id: "g-1" }, mode: "online" })).toEqual({ ok: false, error: "offering_paused" });
  });
});

describe("who can book for a child (PRD §20)", () => {
  it("a guardian for their own child, a student for themself, nobody else", () => {
    const own = { id: "s1", guardianId: "g1" };
    expect(actsFor({ role: "guardian", id: "g1" }, own)).toBe(true);
    expect(actsFor({ role: "student", id: "s1" }, own)).toBe(true);
    expect(actsFor({ role: "student", id: "s2" }, own)).toBe(false);
    expect(actsFor({ role: "guardian", id: "g2" }, own)).toBe(false);
  });
  it("an unlinked student is nobody's child: an empty guardian id matches no one", () => {
    expect(actsFor({ role: "guardian", id: "" }, { id: "s1", guardianId: "" })).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { canBookOffering } from "./booking";

const offering = { subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home" as const, "online" as const] };
const teacher = { serviceAreaIds: ["mezzeh"] };
const child = { guardianId: "g1", gradeId: "bac-sci", areaId: "rukn" };

describe("canBookOffering", () => {
  it("refuses a home visit outside the teacher's areas, allows online", () => {
    expect(canBookOffering({ offering, teacher, child, guardianId: "g1", mode: "student_home" })).toEqual({ ok: false, error: "mode_not_allowed" });
    expect(canBookOffering({ offering, teacher, child, guardianId: "g1", mode: "online" }).ok).toBe(true);
  });

  it("refuses a grade the teacher does not teach", () => {
    expect(canBookOffering({ offering, teacher, child: { ...child, gradeId: "g9" }, guardianId: "g1", mode: "online" })).toEqual({ ok: false, error: "offering_mismatch" });
  });

  it("refuses someone else's child", () => {
    expect(canBookOffering({ offering, teacher, child, guardianId: "g2", mode: "online" })).toEqual({ ok: false, error: "not_your_child" });
  });
});

describe("booking a paused subject", () => {
  it("is refused with its own reason", () => {
    const offering = { subjectId: "math", gradeIds: ["g9"], modes: ["online" as const], paused: true };
    const child = { gradeId: "g9", areaId: "mezzeh", guardianId: "g-1" };
    expect(canBookOffering({ offering, teacher: { serviceAreaIds: [] }, child, guardianId: "g-1", mode: "online" })).toEqual({ ok: false, error: "offering_paused" });
  });
});

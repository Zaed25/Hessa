import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

const input = { teacherId: "t-samer", name: "نور", gradeId: "bac-sci", offeringId: "o-samer-math", mode: "student_home" as const, guardianPhone: "0933 222 001" };

describe("teacher adds a student, guardian joins by link (PRD §19.4)", () => {
  it("keeps the child out of every family until the guardian confirms", async () => {
    const { repos } = createMemoryRepositories();
    const added = await repos.invites.add(input);
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const student = await repos.students.get(added.value.studentId);
    expect(student?.guardianId).toBe("");
    expect((await repos.students.byGuardian("g-rana")).some((s) => s.name === "نور")).toBe(false);
  });

  it("moves the child to the guardian whose number the teacher typed", async () => {
    const { repos } = createMemoryRepositories();
    const added = await repos.invites.add(input);
    if (!added.ok) throw new Error("add failed");
    expect(await repos.invites.join({ code: added.value.code, guardianId: "g-omar" })).toEqual({ ok: false, error: "phone_mismatch" });
    expect((await repos.invites.join({ code: added.value.code, guardianId: "g-rana" })).ok).toBe(true);
    expect((await repos.students.byGuardian("g-rana")).some((s) => s.name === "نور")).toBe(true);
    expect(await repos.invites.join({ code: added.value.code, guardianId: "g-rana" })).toEqual({ ok: false, error: "already_joined" });
    expect(await repos.invites.pending()).toEqual([]);
  });

  it("refuses an offering the teacher does not have", async () => {
    const { repos } = createMemoryRepositories();
    expect(await repos.invites.add({ ...input, offeringId: "o-lama-math" })).toEqual({ ok: false, error: "not_found" });
  });

  it("refuses a grade or place the offering doesn't list", async () => {
    const { repos } = createMemoryRepositories();
    expect(await repos.invites.add({ ...input, gradeId: "no-such-grade" })).toEqual({ ok: false, error: "grade_not_taught" });
    expect(await repos.invites.add({ ...input, mode: "no-such-mode" as never })).toEqual({ ok: false, error: "mode_not_offered" });
    expect(await repos.invites.pending()).toEqual([]);
  });
});

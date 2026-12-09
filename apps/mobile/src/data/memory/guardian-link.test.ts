import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

/** A 15-year-old signs up on 0944 333 001 (the demo clock is December 2026). */
async function newStudent(birthDate = "2011-05-01") {
  const { repos, store } = createMemoryRepositories();
  const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate });
  if (!signed.ok) throw new Error(signed.error);
  return { repos, store, id: signed.value.userId };
}

describe("a student signs up with their own account (PRD §20)", () => {
  it("is a student session, with no guardian and no number a teacher could see", async () => {
    const { repos, store, id } = await newStudent();
    expect(store.state.session).toEqual({ role: "student", userId: id });
    const me = await repos.students.me();
    expect(me).toMatchObject({ ageBand: "minor", student: { guardianId: "", guardianPhone: "", phone: "0944333001" } });
    expect((await repos.students.mine()).map((s) => s.id)).toEqual([id]);
  });

  it("an adult student is their own contact", async () => {
    const { repos } = await newStudent("2007-01-01");
    expect(await repos.students.me()).toMatchObject({ ageBand: "adult", student: { guardianPhone: "0944333001" } });
  });

  it("signs in again on the same number", async () => {
    const { repos, id } = await newStudent();
    repos.auth.signOut();
    const found = await repos.auth.verify({ phone: "0944333001", code: "123456" });
    expect(found).toMatchObject({ ok: true, value: [{ role: "student", id }] });
  });
});

describe("linking a guardian", () => {
  it("sends a link to the parent's number; the parent confirms and sees the student", async () => {
    const { repos, id } = await newStudent();
    expect(await repos.students.requestGuardian({ guardianPhone: "0944 333 001" })).toEqual({ ok: false, error: "own_number" });
    const sent = await repos.students.requestGuardian({ guardianPhone: "+963 933 222 001" });
    expect(sent).toMatchObject({ ok: true, value: { guardianPhone: "0933222001" } });
    expect((await repos.students.me())?.waiting?.guardianPhone).toBe("0933222001");

    repos.demo.setSession({ role: "guardian", userId: "g-omar" });
    expect(await repos.students.linksWaiting("g-omar")).toEqual([]);
    if (!sent.ok) throw new Error(sent.error);
    expect(await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-omar" })).toEqual({ ok: false, error: "phone_mismatch" });

    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect((await repos.students.linksWaiting("g-rana")).map((l) => l.studentName)).toEqual(["نور"]);
    const linked = await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-rana" });
    expect(linked).toMatchObject({ ok: true, value: { guardianId: "g-rana", guardianPhone: "0933222001", phone: "0944333001" } });
    expect((await repos.students.byGuardian("g-rana")).map((s) => s.id)).toContain(id);
    expect(await repos.students.linksWaiting("g-rana")).toEqual([]);
  });

  it("only the signed-in guardian can see or accept links for their number", async () => {
    const { repos } = await newStudent();
    const sent = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
    if (!sent.ok) throw new Error(sent.error);
    repos.demo.setSession({ role: "guardian", userId: "g-omar" });
    expect(await repos.students.linksWaiting("g-rana")).toEqual([]);
    expect(await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-rana" })).toEqual({ ok: false, error: "not_found" });
  });

  it("a new number replaces a link not yet confirmed", async () => {
    const { repos, store } = await newStudent();
    await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
    await repos.students.requestGuardian({ guardianPhone: "0933 222 002" });
    expect(store.state.guardianLinks.map((l) => l.guardianPhone)).toEqual(["0933222002"]);
  });

  it("the parent can't archive the student's own account", async () => {
    const { repos, id } = await newStudent();
    const sent = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
    if (!sent.ok) throw new Error(sent.error);
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-rana" });
    expect(await repos.students.archive({ id, guardianId: "g-rana" })).toEqual({ ok: false, error: "own_account" });
  });

  it("keeps an adult student as their own contact, and won't link twice", async () => {
    const { repos } = await newStudent("2007-01-01");
    const first = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
    if (!first.ok) throw new Error(first.error);
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect(await repos.students.acceptLink({ code: first.value.code, guardianId: "g-rana" })).toMatchObject({ ok: true, value: { guardianPhone: "0944333001" } });
    expect(await repos.students.acceptLink({ code: first.value.code, guardianId: "g-rana" })).toEqual({ ok: false, error: "already_joined" });
  });
});

import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

/*
 * A student books for themself (PRD §20). Lama teaches grade 9 maths at the student's home in
 * Mezzeh only, so every request here is a home visit.
 */
const RANA = { role: "guardian" as const, id: "g-rana" };

async function newStudent(birthDate = "2011-05-01") {
  const { repos, store } = createMemoryRepositories();
  const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate });
  if (!signed.ok) throw new Error(signed.error);
  const id = signed.value.userId;
  const me = { role: "student" as const, id };
  const send = async () => {
    const [start] = await repos.availability.freeSlots({ teacherId: "t-lama", durationMin: 60, studentId: id });
    return repos.trials.send({ actor: me, studentId: id, offeringId: "o-lama-math", mode: "student_home", start: start! });
  };
  return { repos, store, id, me, send };
}

/** Links Rana as the student's guardian, then signs the student back in. */
async function linkRana(repos: Awaited<ReturnType<typeof newStudent>>["repos"], id: string) {
  const sent = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
  if (!sent.ok) throw new Error(sent.error);
  repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  await repos.students.acceptLink({ code: sent.value.code, guardianId: "g-rana" });
  repos.demo.setSession({ role: "student", userId: id });
}

describe("a student books their own trial", () => {
  it("a minor links a guardian first when the platform asks for it", async () => {
    const { send } = await newStudent();
    expect(await send()).toEqual({ ok: false, error: "guardian_required" });
  });

  it("a minor's home visit waits for the guardian, and the teacher doesn't see it yet", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    const sent = await send();
    expect(sent).toMatchObject({ ok: true, value: { status: "awaiting_guardian" } });
    expect((await repos.trials.forTeacher("t-lama")).some((t) => t.studentId === id)).toBe(false);
    expect((await repos.trials.forStudents([id])).map((t) => t.status)).toEqual(["awaiting_guardian"]);
  });

  it("only the linked guardian answers; a yes sends it to the teacher", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    const sent = await send();
    if (!sent.ok) throw new Error(sent.error);
    expect(await repos.trials.guardianApprove({ id: sent.value.id, guardianId: "g-omar" })).toEqual({ ok: false, error: "not_your_child" });
    expect(await repos.trials.guardianApprove({ id: sent.value.id, guardianId: "" })).toEqual({ ok: false, error: "not_your_child" });
    expect(await repos.trials.guardianApprove({ id: sent.value.id, guardianId: "g-rana" })).toMatchObject({ ok: true, value: { status: "pending" } });
    expect((await repos.trials.forTeacher("t-lama")).map((t) => t.id)).toContain(sent.value.id);
  });

  it("a guardian's no closes it, and the teacher never sees it", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    const sent = await send();
    if (!sent.ok) throw new Error(sent.error);
    expect(await repos.trials.guardianDecline({ id: sent.value.id, guardianId: "g-rana" })).toMatchObject({ ok: true, value: { status: "guardian_declined" } });
    expect((await repos.trials.forTeacher("t-lama")).some((t) => t.id === sent.value.id)).toBe(false);
  });

  it("stays hidden from the teacher when its time passes or the slot is taken before the guardian answers", async () => {
    const { repos, store, id, send } = await newStudent();
    await linkRana(repos, id);
    const sent = await send();
    if (!sent.ok) throw new Error(sent.error);
    const karim = await repos.trials.send({ actor: RANA, studentId: "s-karim", offeringId: "o-lama-math", mode: "student_home", start: sent.value.proposedStart });
    if (!karim.ok) throw new Error(karim.error);
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    expect((await repos.trials.accept(karim.value.id)).ok).toBe(true);
    expect((await repos.trials.forStudents([id]))[0]?.status).toBe("time_taken");
    expect((await repos.trials.forTeacher("t-lama")).some((t) => t.studentId === id)).toBe(false);
    repos.demo.advance(Math.ceil((sent.value.proposedStart - store.state.now) / 60_000) + 60);
    expect((await repos.trials.forTeacher("t-lama")).some((t) => t.studentId === id)).toBe(false);
  });

  it("a child with a request waiting for the guardian counts it as open", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    await send();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect(await repos.students.archiveCheck({ id, guardianId: "g-rana" })).toEqual({ ok: false, error: "request_open" });
  });

  it("the student can withdraw while it waits", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    const sent = await send();
    if (!sent.ok) throw new Error(sent.error);
    expect(await repos.trials.withdraw(sent.value.id)).toMatchObject({ ok: true, value: { status: "withdrawn" } });
  });

  it("with linking optional and no guardian, a minor's home visit still waits", async () => {
    const { repos, send } = await newStudent();
    await repos.platform.setPolicy({ guardianLink: "optional", homeVisitApproval: "guardian" });
    expect(await send()).toMatchObject({ ok: true, value: { status: "awaiting_guardian" } });
  });

  it("with approval off, a minor's home visit goes straight to the teacher", async () => {
    const { repos, id, send } = await newStudent();
    await linkRana(repos, id);
    await repos.platform.setPolicy({ guardianLink: "before_booking", homeVisitApproval: "none" });
    expect(await send()).toMatchObject({ ok: true, value: { status: "pending" } });
  });

  it("an adult student books alone, straight to the teacher", async () => {
    const { send } = await newStudent("2007-01-01");
    expect(await send()).toMatchObject({ ok: true, value: { status: "pending" } });
  });

  it("a student can't book for someone else, nor a guardian for a stranger", async () => {
    const { repos, me } = await newStudent("2007-01-01");
    const [start] = await repos.availability.freeSlots({ teacherId: "t-lama", durationMin: 60, studentId: "s-karim" });
    const asStudent = await repos.trials.send({ actor: me, studentId: "s-karim", offeringId: "o-lama-math", mode: "student_home", start: start! });
    expect(asStudent).toEqual({ ok: false, error: "not_your_child" });
    const asOmar = await repos.trials.send({ actor: { role: "guardian", id: "g-omar" }, studentId: "s-karim", offeringId: "o-lama-math", mode: "student_home", start: start! });
    expect(asOmar).toEqual({ ok: false, error: "not_your_child" });
  });

  it("a guardian booking a home visit for their child needs no extra step", async () => {
    const { repos } = createMemoryRepositories();
    const [start] = await repos.availability.freeSlots({ teacherId: "t-lama", durationMin: 60, studentId: "s-karim" });
    const sent = await repos.trials.send({ actor: RANA, studentId: "s-karim", offeringId: "o-lama-math", mode: "student_home", start: start! });
    expect(sent).toMatchObject({ ok: true, value: { status: "pending" } });
  });
});

describe("answering a weekly plan", () => {
  it("only the student's own family answers an offer", async () => {
    const { repos } = createMemoryRepositories();
    expect(await repos.plans.accept({ id: "p-karim-english", actor: { role: "guardian", id: "g-omar" } })).toEqual({ ok: false, error: "not_your_child" });
    expect(await repos.plans.decline({ id: "p-karim-english", actor: { role: "student", id: "s-salma" } })).toEqual({ ok: false, error: "not_your_child" });
    expect((await repos.plans.decline({ id: "p-karim-english", actor: RANA })).ok).toBe(true);
  });

  it("a minor can't accept a home-visit plan alone; their guardian can", async () => {
    const { repos, store, id, me } = await newStudent();
    await linkRana(repos, id);
    const plan = { ...store.state.plans.find((p) => p.id === "p-karim-english")!, id: "p-nour", studentId: id, mode: "student_home" as const };
    store.update((s) => ({ ...s, plans: [...s.plans, plan] }));
    expect(await repos.plans.accept({ id: "p-nour", actor: me })).toEqual({ ok: false, error: "guardian_must_accept" });
    expect((await repos.plans.accept({ id: "p-nour", actor: RANA })).ok).toBe(true);
  });
});

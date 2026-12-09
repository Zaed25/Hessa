import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

/*
 * الأخبار (round 5b). Nour (15) has her own account and links Rana; Lama teaches grade 9
 * maths at the student's home, so Nour's requests are home visits (PRD §20).
 */
async function nourLinkedToRana() {
  const made = createMemoryRepositories();
  const { repos } = made;
  const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2011-05-01" });
  if (!signed.ok) throw new Error(signed.error);
  const nour = signed.value.userId;
  const link = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
  if (!link.ok) throw new Error(link.error);
  repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  await repos.students.acceptLink({ code: link.value.code, guardianId: "g-rana" });
  repos.demo.setSession({ role: "student", userId: nour });
  const [start] = await repos.availability.freeSlots({ teacherId: "t-lama", durationMin: 60, studentId: nour });
  const sent = await repos.trials.send({ actor: { role: "student", id: nour }, studentId: nour, offeringId: "o-lama-math", mode: "student_home", start: start! });
  if (!sent.ok) throw new Error(sent.error);
  return { ...made, nour, requestId: sent.value.id };
}

const keysFor = (store: ReturnType<typeof createMemoryRepositories>["store"], to: string) => store.state.notices.filter((n) => n.to === to).map((n) => n.key);

describe("who hears what (minor protection, CLAUDE.md)", () => {
  it("a minor's home visit: only the guardian is asked; the teacher hears once the guardian says yes", async () => {
    const { repos, store, nour, requestId } = await nourLinkedToRana();
    expect(keysFor(store, "g-rana")).toEqual(["guardianAsked"]);
    expect(keysFor(store, "t-lama")).toEqual([]);
    expect(keysFor(store, nour)).toEqual([]); // she sent it herself
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    await repos.trials.guardianApprove({ id: requestId, guardianId: "g-rana" });
    expect(keysFor(store, "t-lama")).toEqual(["trialNew"]);
  });

  it("the teacher's answer reaches the minor and the linked guardian, never the minor alone", async () => {
    const { repos, store, nour, requestId } = await nourLinkedToRana();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    await repos.trials.guardianApprove({ id: requestId, guardianId: "g-rana" });
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    await repos.trials.accept(requestId);
    expect(keysFor(store, nour)).toContain("trialAccepted");
    expect(keysFor(store, "g-rana")).toContain("trialAccepted");
    expect(keysFor(store, "t-lama")).not.toContain("trialAccepted"); // not told of their own action
  });
});

describe("other events", () => {
  it("a family deleting their account tells each teacher whose plan ended", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    const teachers = store.state.plans.filter((p) => ["s-karim", "s-salma"].includes(p.studentId) && p.status === "active").map((p) => p.teacherId);
    expect(teachers.length).toBeGreaterThan(0);
    await repos.account.deleteAccount();
    for (const t of teachers) expect(keysFor(store, t)).toContain("familyLeft");
  });

  it("a teacher's price change goes to the family, with a link to the plans", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "teacher", userId: "t-samer" });
    const plan = store.state.plans.find((p) => p.teacherId === "t-samer" && p.status === "active")!;
    const done = await repos.plans.changePrice({ id: plan.id, price: 700, effectiveFrom: "2026-12-10" });
    expect(done.ok).toBe(true);
    const guardian = store.state.students.find((s) => s.id === plan.studentId)!.guardianId;
    expect(store.state.notices.find((n) => n.to === guardian && n.key === "priceChanged")?.href).toBe("/(guardian)/plans");
  });
});

describe("reading notices", () => {
  it("each account sees only its own, and opening the page clears the unread count", async () => {
    const { repos, nour } = await nourLinkedToRana();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect(await repos.notices.unread()).toBe(1);
    expect((await repos.notices.mine()).every((n) => n.to === "g-rana")).toBe(true);
    await repos.notices.markSeen();
    expect(await repos.notices.unread()).toBe(0);
    repos.demo.setSession({ role: "student", userId: nour });
    expect(await repos.notices.mine()).toEqual([]);
  });
});

describe("a minor's own actions reach the linked guardian (reviewer, 5b)", () => {
  it("the guardian saying no reaches the minor, not the teacher", async () => {
    const { repos, store, nour, requestId } = await nourLinkedToRana();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    expect((await repos.trials.guardianDecline({ id: requestId, guardianId: "g-rana" })).ok).toBe(true);
    expect(keysFor(store, nour)).toEqual(["guardianDeclined"]);
    expect(keysFor(store, "t-lama")).toEqual([]);
  });

  it("the minor choosing a time and cancelling a lesson: the guardian hears both", async () => {
    const { repos, store, nour, requestId } = await nourLinkedToRana();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    await repos.trials.guardianApprove({ id: requestId, guardianId: "g-rana" });
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    const later = (await repos.availability.freeSlots({ teacherId: "t-lama", durationMin: 60, studentId: nour }))[1]!;
    expect((await repos.trials.counter({ id: requestId, options: [later] })).ok).toBe(true);
    repos.demo.setSession({ role: "student", userId: nour });
    const chosen = await repos.trials.choose({ id: requestId, option: later });
    expect(chosen.ok).toBe(true);
    expect(keysFor(store, "g-rana")).toContain("trialChosenFamily");
    const lesson = store.state.lessons.find((l) => l.studentId === nour && l.status === "scheduled")!;
    expect((await repos.lessons.cancelByFamily(lesson.id)).ok).toBe(true);
    expect(keysFor(store, "g-rana")).toContain("lessonCancelledFamily");
    expect(keysFor(store, "t-lama")).toContain("lessonCancelled");
    expect(keysFor(store, nour)).not.toContain("lessonCancelledFamily"); // not told of her own action
  });

  it("a failed action writes no notice", async () => {
    const { repos, store } = createMemoryRepositories();
    repos.demo.setSession({ role: "teacher", userId: "t-samer" });
    const before = store.state.notices.length;
    expect((await repos.trials.accept("no-such-request")).ok).toBe(false);
    expect(store.state.notices.length).toBe(before);
  });
});

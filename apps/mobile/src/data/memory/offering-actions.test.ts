import { addDays, toLocal } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

function asSamer() {
  const { repos } = createMemoryRepositories();
  repos.demo.setSession({ role: "teacher", userId: "t-samer" });
  return repos;
}
const samerMaths = { teacherId: "t-samer", id: "o-samer-math", subjectId: "math", gradeIds: ["bac-sci"], modes: ["student_home" as const, "online" as const], price: 700, durationMin: 90 };

describe("my subjects and prices (T9)", () => {
  it("changes the price for new requests and leaves plans alone", async () => {
    const repos = asSamer();
    const before = (await repos.plans.forTeacher("t-samer")).map((p) => p.prices);
    const saved = await repos.teachers.updateOffering(samerMaths);
    expect(saved.ok && [saved.value.price, saved.value.trialPrice]).toEqual([700, 300]);
    expect((await repos.plans.forTeacher("t-samer")).map((p) => p.prices)).toEqual(before);
  });

  it("reprices running plans from a date when the teacher asks, and tells each family", async () => {
    const repos = asSamer();
    const impact = await repos.teachers.offeringImpact({ teacherId: "t-samer", id: "o-samer-math" });
    expect(impact.plans).toBeGreaterThan(0);
    const from = addDays(toLocal(repos.demo.now()).date, 1);
    const changed = await repos.teachers.repricePlans({ teacherId: "t-samer", id: "o-samer-math", price: 700, effectiveFrom: from });
    expect(changed.ok && changed.value).toBeGreaterThan(0);
    const running = (await repos.plans.forTeacher("t-samer")).filter((p) => p.offeringId === "o-samer-math" && p.status === "active");
    expect(running.every((p) => p.notice?.price === 700)).toBe(true);
  });

  it("pauses a subject: out of new requests, plans carry on", async () => {
    const repos = asSamer();
    expect((await repos.teachers.setOfferingPaused({ teacherId: "t-samer", id: "o-samer-math", paused: true })).ok).toBe(true);
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    const [start] = await repos.availability.freeSlots({ teacherId: "t-samer", durationMin: 60, studentId: "s-salma" });
    const sent = await repos.trials.send({ actor: { role: "guardian", id: "g-rana" }, studentId: "s-salma", offeringId: "o-samer-math", mode: "online", start: start! });
    expect(sent).toEqual({ ok: false, error: "offering_paused" });
    expect((await repos.plans.forTeacher("t-samer")).some((p) => p.status === "active")).toBe(true);
  });

  it("refuses another teacher's subject", async () => {
    const repos = asSamer();
    expect(await repos.teachers.updateOffering({ ...samerMaths, teacherId: "t-lama", id: "o-lama-math" })).toEqual({ ok: false, error: "not_found" });
    expect(await repos.teachers.setOfferingPaused({ teacherId: "t-samer", id: "o-lama-math", paused: true })).toEqual({ ok: false, error: "not_found" });
  });

  it("keeps the subject itself and a custom trial price when not sent", async () => {
    const repos = asSamer();
    const saved = await repos.teachers.updateOffering({ ...samerMaths, subjectId: "physics", price: 600 });
    expect(saved.ok && [saved.value.subjectId, saved.value.trialPrice]).toEqual(["math", 300]);
  });

  it("refuses a bad reprice before touching any plan", async () => {
    const repos = asSamer();
    const before = JSON.stringify(await repos.plans.forTeacher("t-samer"));
    const today = toLocal(repos.demo.now()).date;
    expect(await repos.teachers.repricePlans({ teacherId: "t-samer", id: "o-samer-math", price: 0, effectiveFrom: addDays(today, 1) })).toEqual({ ok: false, error: "price_invalid" });
    expect(await repos.teachers.repricePlans({ teacherId: "t-samer", id: "o-samer-math", price: 700, effectiveFrom: today })).toEqual({ ok: false, error: "effective_too_soon" });
    expect(JSON.stringify(await repos.plans.forTeacher("t-samer"))).toBe(before);
  });

  it("keeps a sent request at its price when the trial price changes", async () => {
    const repos = asSamer();
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    const [start] = await repos.availability.freeSlots({ teacherId: "t-samer", durationMin: 60, studentId: "s-salma" });
    const sent = await repos.trials.send({ actor: { role: "guardian", id: "g-rana" }, studentId: "s-salma", offeringId: "o-samer-math", mode: "online", start: start! });
    if (!sent.ok) throw new Error(sent.error);
    repos.demo.setSession({ role: "teacher", userId: "t-samer" });
    await repos.teachers.updateOffering({ ...samerMaths, trialPrice: 500 });
    expect((await repos.trials.accept(sent.value.id)).ok).toBe(true);
    const lesson = (await repos.lessons.byStudent("s-salma")).find((l) => l.isTrial && l.start === start);
    expect(lesson?.price).toBe(300);
  });

  it("takes no new plan offers or students on a paused subject, and no one else's subject", async () => {
    const repos = asSamer();
    await repos.teachers.setOfferingPaused({ teacherId: "t-samer", id: "o-samer-math", paused: true });
    const student = { teacherId: "t-samer", name: "نور", gradeId: "bac-sci", offeringId: "o-samer-math", mode: "online" as const, guardianPhone: "0955 000 222" };
    expect(await repos.invites.add(student)).toEqual({ ok: false, error: "offering_paused" });
    const draft = { teacherId: "t-samer", studentId: "s-lian", offeringId: "o-samer-math", mode: "online" as const, slots: [{ weekday: 1 as const, startMin: 600 }], price: 600, startsOn: addDays(toLocal(repos.demo.now()).date, 2) };
    expect(await repos.plans.offer(draft)).toEqual({ ok: false, error: "offering_paused" });
    expect(await repos.plans.offer({ ...draft, offeringId: "o-lama-math" })).toEqual({ ok: false, error: "not_found" });
  });
});

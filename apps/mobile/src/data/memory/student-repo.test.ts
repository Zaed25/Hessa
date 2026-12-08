import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

function asRana() {
  const { repos, store } = createMemoryRepositories();
  repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  return { repos, store };
}

describe("a family adds and edits its own children (G2)", () => {
  it("adds a child with the guardian's number, ready for search", async () => {
    const { repos } = asRana();
    const added = await repos.students.add({ guardianId: "g-rana", name: " نور ", gradeId: "g9", areaId: "mezzeh" });
    expect(added).toMatchObject({ ok: true, value: { name: "نور", guardianId: "g-rana", guardianPhone: "0933222001" } });
    expect((await repos.students.byGuardian("g-rana")).map((c) => c.name)).toContain("نور");
  });

  it("changes the grade", async () => {
    const { repos } = asRana();
    const saved = await repos.students.update({ id: "s-salma", guardianId: "g-rana", name: "سلمى", gradeId: "g9", areaId: "mezzeh" });
    expect(saved).toMatchObject({ ok: true, value: { gradeId: "g9" } });
  });

  it("never adds to or edits another family's children", async () => {
    const { repos } = asRana();
    expect(await repos.students.add({ guardianId: "g-omar", name: "نور", gradeId: "g9", areaId: "rukn" })).toEqual({ ok: false, error: "not_found" });
    expect(await repos.students.update({ id: "s-omar", guardianId: "g-rana", name: "عمر", gradeId: "g9", areaId: "rukn" })).toEqual({ ok: false, error: "not_found" });
    expect(await repos.students.archive({ id: "s-omar", guardianId: "g-omar" })).toEqual({ ok: false, error: "not_found" });
  });
});

describe("archiving a child", () => {
  it("is refused while a plan runs, and nothing changes", async () => {
    const { repos } = asRana();
    expect(await repos.students.archive({ id: "s-karim", guardianId: "g-rana" })).toEqual({ ok: false, error: "plan_running" });
    expect((await repos.students.byGuardian("g-rana")).map((c) => c.id)).toContain("s-karim");
  });

  it("hides a child with nothing running from ولادي, keeps its data, and can bring it back", async () => {
    const { repos } = asRana();
    const added = await repos.students.add({ guardianId: "g-rana", name: "نور", gradeId: "g9", areaId: "mezzeh" });
    if (!added.ok) throw new Error(added.error);
    const id = added.value.id;
    expect(await repos.students.archiveCheck({ id, guardianId: "g-rana" })).toEqual({ ok: true, value: true });
    expect(await repos.students.archive({ id, guardianId: "g-rana" })).toMatchObject({ ok: true, value: { archived: true } });
    expect((await repos.students.byGuardian("g-rana")).map((c) => c.id)).not.toContain(id);
    expect((await repos.students.archived("g-rana")).map((c) => c.id)).toEqual([id]);
    expect(await repos.students.get(id)).toBeDefined();
    await repos.students.restore({ id, guardianId: "g-rana" });
    expect((await repos.students.byGuardian("g-rana")).map((c) => c.id)).toContain(id);
  });

  it("waits for booked lessons and money still owed", async () => {
    const { repos, store } = asRana();
    const added = await repos.students.add({ guardianId: "g-rana", name: "نور", gradeId: "g9", areaId: "mezzeh" });
    if (!added.ok) throw new Error(added.error);
    const id = added.value.id;
    const lesson = store.state.lessons.find((l) => l.status === "scheduled" && l.start > store.state.now)!;
    store.update((s) => ({ ...s, lessons: [...s.lessons, { ...lesson, id: "l-nour", studentId: id }] }));
    expect(await repos.students.archive({ id, guardianId: "g-rana" })).toEqual({ ok: false, error: "lessons_booked" });
    store.update((s) => ({ ...s, lessons: s.lessons.filter((l) => l.id !== "l-nour") }));
    store.update((s) => ({ ...s, ledger: [...s.ledger, { id: "c-nour", teacherId: "t-lama", studentId: id, kind: "charge", amount: 400, status: "confirmed", createdBy: "teacher", at: s.now }] }));
    expect(await repos.students.archive({ id, guardianId: "g-rana" })).toEqual({ ok: false, error: "balance_open" });
  });

  it("waits for an open trial request, so a teacher never books a child the family can't see", async () => {
    const { repos, store } = asRana();
    const added = await repos.students.add({ guardianId: "g-rana", name: "نور", gradeId: "g9", areaId: "mezzeh" });
    if (!added.ok) throw new Error(added.error);
    const id = added.value.id;
    const request = store.state.trials[0]!;
    store.update((s) => ({ ...s, trials: [...s.trials, { ...request, id: "r-nour", studentId: id, status: "pending" }] }));
    expect(await repos.students.archive({ id, guardianId: "g-rana" })).toEqual({ ok: false, error: "request_open" });
  });

  it("keeps an archived child out of new trial requests and plan offers", async () => {
    const { repos, store } = asRana();
    const added = await repos.students.add({ guardianId: "g-rana", name: "نور", gradeId: "g9", areaId: "mezzeh" });
    if (!added.ok) throw new Error(added.error);
    const id = added.value.id;
    await repos.students.archive({ id, guardianId: "g-rana" });
    const offering = store.state.offerings.find((o) => o.id === "o-lama-math")!;
    const sent = await repos.trials.send({ actor: { role: "guardian", id: "g-rana" }, studentId: id, offeringId: offering.id, mode: offering.modes[0]!, start: store.state.now + 86_400_000 });
    expect(sent).toEqual({ ok: false, error: "not_found" });

    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    const today = new Date(store.state.now + 2 * 86_400_000).toISOString().slice(0, 10);
    const offered = await repos.plans.offer({ teacherId: "t-lama", studentId: id, offeringId: offering.id, mode: offering.modes[0]!, slots: [{ weekday: 1, startMin: 600 }], price: 400, startsOn: today });
    expect(offered).toEqual({ ok: false, error: "not_found" });
  });
});

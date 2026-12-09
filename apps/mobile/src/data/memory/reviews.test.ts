import { weightedRating } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

const asRana = () => {
  const made = createMemoryRepositories();
  made.repos.demo.setSession({ role: "guardian", userId: "g-rana" });
  return made;
};

describe("rating a teacher (round 5c, PRD §16.10)", () => {
  it("Rana is asked about Lama: Karim has had two lessons with her; not about a teacher with one", async () => {
    const { repos, store } = asRana();
    const pending = await repos.reviews.pending();
    expect(pending.map((p) => p.teacherId)).toContain("t-lama");
    const once = store.state.teachers.find((t) => !pending.some((p) => p.teacherId === t.id) &&
      store.state.lessons.filter((l) => l.teacherId === t.id && ["s-karim", "s-salma"].includes(l.studentId) && l.status === "done").length === 1);
    if (once) expect(await repos.reviews.canReview(once.id)).toBe(false);
  });

  it("saving adds to the teacher's totals once; editing replaces the stars", async () => {
    const { repos, store } = asRana();
    const lama = () => store.state.teachers.find((t) => t.id === "t-lama")!;
    const before = { sum: lama().ratingSum, count: lama().ratingCount };
    expect((await repos.reviews.save({ teacherId: "t-lama", stars: 5, comment: "  صبورة   وواضحة " })).ok).toBe(true);
    expect(lama()).toMatchObject({ ratingSum: before.sum + 5, ratingCount: before.count + 1 });
    expect((await repos.reviews.save({ teacherId: "t-lama", stars: 3, comment: "" })).ok).toBe(true);
    expect(lama()).toMatchObject({ ratingSum: before.sum + 3, ratingCount: before.count + 1 });
    expect((await repos.reviews.mine("t-lama"))?.stars).toBe(3);
    expect(await repos.reviews.pending()).not.toContainEqual(expect.objectContaining({ teacherId: "t-lama" }));
    expect(weightedRating({ sum: lama().ratingSum, count: lama().ratingCount })).toBeGreaterThan(0);
  });

  it("the profile shows comments without who wrote them", async () => {
    const { repos } = asRana();
    await repos.reviews.save({ teacherId: "t-lama", stars: 5, comment: "صبورة" });
    const shown = await repos.reviews.forTeacher("t-lama");
    expect(shown).toHaveLength(1);
    expect(Object.keys(shown[0]!).sort()).toEqual(["at", "comment", "id", "stars"]);
  });

  it("refuses too early, bad stars, and a teacher", async () => {
    const { repos } = asRana();
    expect(await repos.reviews.save({ teacherId: "t-reem", stars: 5, comment: "" })).toEqual({ ok: false, error: "too_early" });
    expect(await repos.reviews.save({ teacherId: "t-lama", stars: 0, comment: "" })).toEqual({ ok: false, error: "stars_invalid" });
    repos.demo.setSession({ role: "teacher", userId: "t-lama" });
    expect(await repos.reviews.save({ teacherId: "t-lama", stars: 5, comment: "" })).toEqual({ ok: false, error: "too_early" });
    expect(await repos.reviews.pending()).toEqual([]);
  });

  it("a minor with a linked guardian does not rate; the guardian does (CLAUDE.md)", async () => {
    const { repos } = createMemoryRepositories();
    const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2011-05-01" });
    if (!signed.ok) throw new Error(signed.error);
    const link = await repos.students.requestGuardian({ guardianPhone: "0933 222 001" });
    if (!link.ok) throw new Error(link.error);
    repos.demo.setSession({ role: "guardian", userId: "g-rana" });
    await repos.students.acceptLink({ code: link.value.code, guardianId: "g-rana" });
    repos.demo.setSession({ role: "student", userId: signed.value.userId });
    expect(await repos.reviews.pending()).toEqual([]);
    expect(await repos.reviews.save({ teacherId: "t-lama", stars: 5, comment: "" })).toEqual({ ok: false, error: "guardian_rates" });
  });
});

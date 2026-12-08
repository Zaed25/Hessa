import { addDays, toLocal } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

function asSamer() {
  const { repos } = createMemoryRepositories();
  repos.demo.setSession({ role: "teacher", userId: "t-samer" });
  return repos;
}

async function nextLessonDay(repos: ReturnType<typeof asSamer>) {
  const now = repos.demo.now();
  const upcoming = (await repos.lessons.byTeacher("t-samer")).filter((l) => l.status === "scheduled" && l.start > now + 3 * 86_400_000);
  return toLocal(upcoming[0]!.start).date;
}

describe("a day off (T4)", () => {
  it("shows the lessons it would cancel, then cancels them with no fee", async () => {
    const repos = asSamer();
    const date = await nextLessonDay(repos);
    const preview = await repos.teachers.previewHoliday({ teacherId: "t-samer", exception: { date } });
    expect(preview.lessons.length).toBeGreaterThan(0);
    expect(preview.late).toBe(0);
    const ledgerBefore = (await repos.ledger.pairsForTeacher("t-samer")).map((p) => p.summary);
    const added = await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date } });
    expect(added).toEqual({ ok: true, value: { cancelled: preview.lessons.length } });
    const lessons = await repos.lessons.byTeacher("t-samer");
    for (const l of preview.lessons) expect(lessons.find((x) => x.id === l.id)).toMatchObject({ status: "teacher_cancelled", holiday: { lateNotice: false } });
    expect((await repos.ledger.pairsForTeacher("t-samer")).map((p) => p.summary)).toEqual(ledgerBefore);
  });

  it("is not booked again when the nightly job runs", async () => {
    const repos = asSamer();
    const date = addDays(toLocal(repos.demo.now()).date, 30);
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date } });
    repos.demo.advance(5 * 24 * 60);
    const onDay = (await repos.lessons.byTeacher("t-samer")).filter((l) => toLocal(l.start).date === date && l.status === "scheduled");
    expect(onDay).toEqual([]);
  });

  it("refuses the same day twice and another teacher's calendar", async () => {
    const repos = asSamer();
    const date = addDays(toLocal(repos.demo.now()).date, 10);
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date } });
    expect(await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date } })).toEqual({ ok: false, error: "already_off" });
    expect(await repos.teachers.addHoliday({ teacherId: "t-lama", exception: { date } })).toEqual({ ok: false, error: "not_found" });
  });

  it("lists booked lessons outside new hours without cancelling them", async () => {
    const repos = asSamer();
    const outside = await repos.teachers.outsideHours({ teacherId: "t-samer", windows: [] });
    expect(outside.length).toBeGreaterThan(0);
    expect(outside.every((l) => l.status === "scheduled")).toBe(true);
  });
});

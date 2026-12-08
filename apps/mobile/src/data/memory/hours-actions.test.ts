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

  it("marks a lesson less than 48 hours away as late notice", async () => {
    const repos = asSamer();
    const now = repos.demo.now();
    const soon = (await repos.lessons.byTeacher("t-samer")).find((l) => l.status === "scheduled" && l.start > now && l.start < now + 48 * 3_600_000)!;
    const date = toLocal(soon.start).date;
    const preview = await repos.teachers.previewHoliday({ teacherId: "t-samer", exception: { date } });
    expect(preview.late).toBeGreaterThan(0);
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date } });
    expect(await repos.lessons.get(soon.id)).toMatchObject({ status: "teacher_cancelled", holiday: { lateNotice: true } });
  });

  it("leaves an already cancelled lesson as it was", async () => {
    const repos = asSamer();
    const date = await nextLessonDay(repos);
    const first = await repos.teachers.previewHoliday({ teacherId: "t-samer", exception: { date } });
    const target = first.lessons[0]!;
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date: toLocal(target.start).date, startMin: toLocal(target.start).minuteOfDay, endMin: toLocal(target.end).minuteOfDay } });
    const again = await repos.teachers.previewHoliday({ teacherId: "t-samer", exception: { date } });
    expect(again.lessons.map((l) => l.id)).not.toContain(target.id);
    expect(await repos.lessons.get(target.id)).toMatchObject({ status: "teacher_cancelled", holiday: { lateNotice: false } });
  });

  it("takes part of a day off without touching lessons outside it", async () => {
    const repos = asSamer();
    const date = await nextLessonDay(repos);
    const onDay = (await repos.lessons.byTeacher("t-samer")).filter((l) => l.status === "scheduled" && toLocal(l.start).date === date);
    const firstStart = toLocal(onDay[0]!.start).minuteOfDay;
    const added = await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date, startMin: 0, endMin: firstStart } });
    expect(added).toEqual({ ok: true, value: { cancelled: 0 } });
    expect((await repos.lessons.get(onDay[0]!.id))?.status).toBe("scheduled");
  });

  it("removes only the time off chosen; lessons it cancelled stay cancelled and are not booked twice", async () => {
    const repos = asSamer();
    const date = addDays(toLocal(repos.demo.now()).date, 30);
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date, startMin: 480, endMin: 600 } });
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date, startMin: 960, endMin: 1140 } });
    await repos.teachers.removeHoliday({ teacherId: "t-samer", date, startMin: 480 });
    expect((await repos.teachers.get("t-samer"))?.schedule.exceptions.filter((e) => e.date === date)).toEqual([{ date, startMin: 960, endMin: 1140 }]);

    const day = await nextLessonDay(repos);
    const { lessons } = await repos.teachers.previewHoliday({ teacherId: "t-samer", exception: { date: day } });
    await repos.teachers.addHoliday({ teacherId: "t-samer", exception: { date: day } });
    await repos.teachers.removeHoliday({ teacherId: "t-samer", date: day });
    repos.demo.advance(24 * 60);
    const after = await repos.lessons.byTeacher("t-samer");
    for (const l of lessons) expect(after.find((x) => x.id === l.id)?.status).toBe("teacher_cancelled");
    const rebooked = after.filter((l) => toLocal(l.start).date === day && l.status === "scheduled");
    expect(rebooked).toEqual([]);
  });

  it("shows nothing of another teacher's calendar", async () => {
    const repos = asSamer();
    const date = addDays(toLocal(repos.demo.now()).date, 5);
    expect(await repos.teachers.previewHoliday({ teacherId: "t-lama", exception: { date } })).toEqual({ lessons: [], late: 0 });
    expect(await repos.teachers.outsideHours({ teacherId: "t-lama", windows: [] })).toEqual([]);
    expect(await repos.teachers.removeHoliday({ teacherId: "t-lama", date })).toEqual({ ok: false, error: "not_found" });
  });
});

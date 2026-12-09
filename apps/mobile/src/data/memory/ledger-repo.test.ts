import { fromLocal, lessonPayment, toLocal } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

// Demo clock: Saturday 5 Dec 2026, 10:00. Samer (policy half) teaches Lian on Saturdays at 17:00 for 600.
// Lama (policy half) teaches Karim Mondays 17:00 and Thursdays 16:00 for 400.
const asFamily = { role: "guardian" as const, userId: "g-rana" };
const asTeacher = (userId: string) => ({ role: "teacher" as const, userId });

function setup() {
  return createMemoryRepositories();
}

const lessonAt = (store: ReturnType<typeof setup>["store"], studentId: string, date: string) =>
  store.state.lessons.find((l) => l.studentId === studentId && toLocal(l.start).date === date)!;

describe("family cancellation with fee preview (stakeholder acceptance 7)", () => {
  it("is free exactly 24 hours before, and costs half a lesson one minute later", async () => {
    const { repos, store } = setup();
    const lesson = lessonAt(store, "s-lian", "2026-12-12");
    const minutesUntil = (date: string, hhmm: number) => (fromLocal(date, hhmm) - store.state.now) / 60_000;
    repos.demo.advance(minutesUntil("2026-12-11", 17 * 60));
    expect(await repos.lessons.previewCancel(lesson.id)).toEqual({ status: "cancelled", fee: 0 });
    repos.demo.advance(1);
    expect(await repos.lessons.previewCancel(lesson.id)).toEqual({ status: "cancelled_late", fee: 300 });
    const before = (await repos.ledger.forPair({ teacherId: "t-samer", studentId: "s-lian" })).summary.balance;
    expect((await repos.lessons.cancelByFamily(lesson.id)).ok).toBe(true);
    const after = (await repos.ledger.forPair({ teacherId: "t-samer", studentId: "s-lian" })).summary.balance;
    expect(after - before).toBe(300);
  });

  it("writes no ledger line for a free cancellation", async () => {
    const { repos, store } = setup();
    const lesson = lessonAt(store, "s-lian", "2026-12-12");
    const lines = store.state.ledger.length;
    expect(await repos.lessons.cancelByFamily(lesson.id)).toEqual({ ok: true, value: { status: "cancelled", fee: 0 } });
    expect(store.state.ledger.length).toBe(lines);
  });
});

describe("payments and disputes (stakeholder acceptance 8, 10, 11)", () => {
  it("a family payment waits for the teacher, then lowers the balance", async () => {
    const { repos } = setup();
    const pair = { teacherId: "t-lama", studentId: "s-karim" };
    const { summary, entries } = await repos.ledger.forPair(pair);
    expect(summary.pendingPayments).toBe(800);
    repos.demo.setSession(asTeacher("t-lama"));
    expect((await repos.ledger.confirm(entries.find((e) => e.kind === "payment")!.id)).ok).toBe(true);
    expect((await repos.ledger.forPair(pair)).summary.balance).toBe(summary.balance - 800);
  });

  it("only the family disputes; correcting 'done' to 'absent' reverses 400 and adds 200", async () => {
    const { repos, store } = setup();
    const pair = { teacherId: "t-lama", studentId: "s-karim" };
    const lesson = lessonAt(store, "s-karim", "2026-12-03");
    repos.demo.setSession(asTeacher("t-lama"));
    expect(await repos.lessons.record({ lessonId: lesson.id, status: "done" })).toEqual({ ok: true, value: { lessonId: lesson.id, amount: 400 } });
    const charge = store.state.ledger.find((e) => e.lessonId === lesson.id)!;
    expect(await repos.ledger.dispute(charge.id)).toEqual({ ok: false, error: "not_allowed" });

    repos.demo.setSession(asFamily);
    expect((await repos.ledger.dispute(charge.id)).ok).toBe(true);
    const disputed = (await repos.ledger.forPair(pair)).summary;
    expect(disputed.disputed).toBe(400);

    repos.demo.setSession(asTeacher("t-lama"));
    expect((await repos.lessons.correct({ lessonId: lesson.id, status: "student_absent", reason: "الطالب ما كان بالبيت" })).ok).toBe(true);
    const after = await repos.ledger.forPair(pair);
    expect(after.summary.balance).toBe(disputed.balance - 200);
    expect(after.entries.filter((e) => e.lessonId === lesson.id || e.reversalOf === charge.id).map((e) => e.amount).sort()).toEqual([-400, 200, 400]);
  });

  it("a withdrawn family payment stays in the history and stops counting", async () => {
    const { repos } = setup();
    const pair = { teacherId: "t-lama", studentId: "s-karim" };
    const payment = (await repos.ledger.forPair(pair)).entries.find((e) => e.kind === "payment")!;
    expect((await repos.ledger.withdraw(payment.id)).ok).toBe(true);
    const after = await repos.ledger.forPair(pair);
    expect(after.summary.pendingPayments).toBe(0);
    expect(after.entries.find((e) => e.id === payment.id)?.status).toBe("rejected");
  });
});

describe("notes (stakeholder acceptance 12)", () => {
  it("only for a lesson that happened, and only that child's family sees it", async () => {
    const { repos, store } = setup();
    const upcoming = lessonAt(store, "s-karim", "2026-12-07");
    expect(await repos.notes.save({ lessonId: upcoming.id, covered: "x", homework: "", rating: "good" })).toEqual({ ok: false, error: "not_done" });
    const done = store.state.lessons.find((l) => l.studentId === "s-lian" && l.status === "done")!;
    expect((await repos.notes.save({ lessonId: done.id, covered: "التكامل", homework: "تمرين ٣", rating: "excellent" })).ok).toBe(true);
    expect((await repos.notes.forStudent("s-lian"))[0]?.covered).toBe("التكامل");
    expect((await repos.notes.forStudent("s-karim")).some((n) => n.covered === "التكامل")).toBe(false);
  });
});

describe("paying after each lesson (PRD §20)", () => {
  async function doneLesson() {
    const { repos, store } = setup();
    const lesson = lessonAt(store, "s-karim", "2026-12-03");
    repos.demo.setSession(asTeacher("t-lama"));
    await repos.lessons.record({ lessonId: lesson.id, status: "done" });
    return { repos, lesson, pair: { teacherId: "t-lama", studentId: "s-karim" } };
  }

  it("the family pays that lesson's amount; it waits for the teacher and isn't suggested twice", async () => {
    const { repos, lesson, pair } = await doneLesson();
    repos.demo.setSession(asFamily);
    const before = await repos.ledger.forPair(pair);
    expect(lessonPayment({ entries: before.entries, lessonId: lesson.id })).toBe(400);
    const paid = await repos.ledger.logPayment({ ...pair, amount: 400, method: "cash", lessonId: lesson.id });
    expect(paid).toMatchObject({ ok: true, value: { status: "pending", lessonId: lesson.id, amount: -400, createdBy: "family" } });
    expect(lessonPayment({ entries: (await repos.ledger.forPair(pair)).entries, lessonId: lesson.id })).toBe(0);
    expect(await repos.ledger.logPayment({ ...pair, amount: 400, method: "cash", lessonId: lesson.id })).toEqual({ ok: false, error: "invalid_state" });
    expect(await repos.ledger.logPayment({ teacherId: "t-lama", studentId: "s-salma", amount: 400, method: "cash", lessonId: lesson.id })).toEqual({ ok: false, error: "invalid_state" });
    repos.demo.setSession(asTeacher("t-lama"));
    expect((await repos.ledger.confirm(paid.ok ? paid.value.id : "")).ok).toBe(true);
  });

  it("only the two sides of the ledger log a payment in it", async () => {
    const { repos, lesson, pair } = await doneLesson();
    const pay = () => repos.ledger.logPayment({ ...pair, amount: 400, method: "cash", lessonId: lesson.id });
    repos.demo.setSession({ role: "guardian", userId: "g-omar" });
    expect(await pay()).toEqual({ ok: false, error: "not_allowed" });
    repos.demo.setSession(asTeacher("t-samer"));
    expect(await pay()).toEqual({ ok: false, error: "not_allowed" });
    repos.demo.setSession({ role: "student", userId: "s-salma" });
    expect(await pay()).toEqual({ ok: false, error: "not_allowed" });
  });

  it("a student with their own account pays for themself", async () => {
    const { repos } = setup();
    const signed = await repos.auth.signUp({ role: "student", phone: "0944 333 001", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2007-01-01" });
    if (!signed.ok) throw new Error(signed.error);
    const paid = await repos.ledger.logPayment({ teacherId: "t-lama", studentId: signed.value.userId, amount: 200, method: "sham_cash" });
    expect(paid).toMatchObject({ ok: true, value: { status: "pending", createdBy: "family" } });
  });
});

import { describe, expect, it } from "vitest";
import { resolveMention } from "./mentions";
import { TEACHER_PHRASES } from "./phrases";
import { resolveIntents, type ResolveContext } from "./resolve";
import type { DayLesson } from "./types";

const roster = [
  { id: "s1", name: "أحمد خالد" },
  { id: "s2", name: "سامر حداد" },
  { id: "s3", name: "لين العلي" },
];
const today: DayLesson[] = [
  { id: "l1", studentId: "s1", state: "open" },
  { id: "l2", studentId: "s2", state: "open" },
  { id: "l3", studentId: "s3", state: "done" },
];
const ctx: ResolveContext = { roster, today };
const phrase = (said: string) => TEACHER_PHRASES.find((p) => p.said === said)?.intents ?? [];

describe("resolveMention", () => {
  it("matches a first name, with or without hamza", () => {
    expect(resolveMention("أحمد", roster)).toEqual({ kind: "one", id: "s1" });
    expect(resolveMention("احمد", roster)).toEqual({ kind: "one", id: "s1" });
  });

  it("asks when two students share a first name, and narrows with the family name", () => {
    const two = [...roster, { id: "s4", name: "أحمد سليمان" }];
    expect(resolveMention("أحمد", two)).toEqual({ kind: "many", ids: ["s1", "s4"] });
    expect(resolveMention("أحمد س", two)).toEqual({ kind: "one", id: "s4" });
  });

  it("prefers an exact name over a longer one that starts the same", () => {
    const close = [{ id: "a", name: "سامي" }, { id: "b", name: "سامية" }];
    expect(resolveMention("سامي", close)).toEqual({ kind: "one", id: "a" });
  });

  it("reads a leading «و» as «and» only when no student's name starts with it", () => {
    expect(resolveMention("وسامر", roster)).toEqual({ kind: "one", id: "s2" });
    const wael = [...roster, { id: "w", name: "وائل" }];
    expect(resolveMention("وائل", wael)).toEqual({ kind: "one", id: "w" });
  });

  it("finds nobody for an unknown or empty name", () => {
    expect(resolveMention("كريم", roster)).toEqual({ kind: "none" });
    expect(resolveMention("  ", roster)).toEqual({ kind: "none" });
  });
});

describe("resolveIntents", () => {
  it("turns 'أحمد دفع ستمية وسامر غاب' into two actions for one confirmation card", () => {
    const plan = resolveIntents(phrase("أحمد دفع ستمية وسامر غاب"), ctx);
    expect(plan.questions).toEqual([]);
    expect(plan.actions).toEqual([
      { kind: "log_payment", studentId: "s1", amount: 600 },
      { kind: "record_attendance", lessonId: "l2", studentId: "s2", outcome: "student_absent" },
    ]);
  });

  it("lets a note follow 'خلصت' in the same sentence", () => {
    const plan = resolveIntents(phrase("خلصت مع أحمد، أخدنا المعادلات والواجب تمارين الصفحة ٤٠"), ctx);
    expect(plan.actions).toEqual([
      { kind: "record_attendance", lessonId: "l1", studentId: "s1", outcome: "done" },
      { kind: "write_note", lessonId: "l1", studentId: "s1", covered: "المعادلات", homework: "تمارين الصفحة ٤٠" },
    ]);
  });

  it("refuses a note for a lesson the student missed (notes need a lesson that happened)", () => {
    const plan = resolveIntents(
      [
        { kind: "attendance", who: { name: "سامر" }, outcome: "student_absent" },
        { kind: "note", who: { name: "سامر" }, covered: "شي" },
      ],
      ctx,
    );
    expect(plan.questions).toEqual([{ code: "no_lesson_today", studentId: "s2" }]);
  });

  it("puts a nameless note on the day's only finished lesson, and asks when there are several", () => {
    expect(resolveIntents([{ kind: "note", covered: "قانون نيوتن" }], ctx).actions).toEqual([
      { kind: "write_note", lessonId: "l3", studentId: "s3", covered: "قانون نيوتن", homework: undefined },
    ]);
    const twoDone = { roster, today: today.map((l) => ({ ...l, state: "done" as const })) };
    expect(resolveIntents([{ kind: "note", covered: "x" }], twoDone).questions).toEqual([{ code: "which_lesson" }]);
  });

  it("asks instead of guessing", () => {
    const plan = resolveIntents(
      [
        { kind: "payment", who: { name: "كريم" }, amountText: "ستمية" },
        { kind: "payment", who: { name: "أحمد" }, amountText: "شي" },
        { kind: "attendance", who: { name: "لين" }, outcome: "done" },
        { kind: "note", covered: "   " },
      ],
      ctx,
    );
    expect(plan.actions).toEqual([]);
    expect(plan.questions).toEqual([
      { code: "unknown_student", name: "كريم" },
      { code: "amount_unclear", text: "شي" },
      { code: "already_recorded", studentId: "s3" },
      { code: "empty_note" },
    ]);
  });

  it("records the latest started lesson, and says when the lesson has not started yet", () => {
    const days = {
      roster,
      today: [
        { id: "old", studentId: "s1", state: "open" as const },
        { id: "new", studentId: "s1", state: "open" as const },
        { id: "later", studentId: "s2", state: "upcoming" as const },
      ],
    };
    expect(resolveIntents([{ kind: "attendance", who: { name: "أحمد" }, outcome: "done" }], days).actions[0]).toMatchObject({ lessonId: "new" });
    expect(resolveIntents([{ kind: "attendance", who: { name: "سامر" }, outcome: "done" }], days).questions).toEqual([{ code: "not_started", studentId: "s2" }]);
  });

  it("uses the student the teacher picked, even when names still collide", () => {
    const same = [{ id: "a", name: "أحمد علي" }, { id: "b", name: "أحمد علي الخطيب" }];
    const days = { roster: same, today: [{ id: "lb", studentId: "b", state: "open" as const }] };
    const said = [{ kind: "attendance" as const, who: { name: "أحمد علي" }, outcome: "done" as const }];
    expect(resolveIntents(said, days).questions[0]).toMatchObject({ code: "which_student" });
    const picked = [{ kind: "attendance" as const, who: { name: "أحمد علي", id: "b" }, outcome: "done" as const }];
    expect(resolveIntents(picked, days).actions).toEqual([{ kind: "record_attendance", lessonId: "lb", studentId: "b", outcome: "done" }]);
  });

  it("never records the same lesson twice in one card", () => {
    const twice = [
      { kind: "attendance" as const, who: { name: "أحمد" }, outcome: "done" as const },
      { kind: "attendance" as const, who: { name: "أحمد" }, outcome: "done" as const },
    ];
    const plan = resolveIntents(twice, ctx);
    expect(plan.actions).toHaveLength(1);
    expect(plan.questions).toEqual([{ code: "already_recorded", studentId: "s1" }]);
  });

  it("lists what will not be written, next to what will", () => {
    const said = [
      { kind: "payment" as const, who: { name: "أحمد" }, amountText: "ستمية" },
      { kind: "attendance" as const, who: { name: "كريم" }, outcome: "student_absent" as const },
    ];
    const plan = resolveIntents(said, ctx);
    expect(plan.actions).toHaveLength(1);
    expect(plan.skipped).toEqual([said[1]]);
  });

  it("resolves every sample phrase without an unknown student", () => {
    for (const p of TEACHER_PHRASES) {
      const plan = resolveIntents(p.intents, ctx);
      expect(plan.questions.filter((q) => q.code === "unknown_student"), p.said).toEqual([]);
    }
  });
});

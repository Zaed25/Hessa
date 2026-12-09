import { resolveMention } from "./mentions";
import { parseSpokenAmount } from "./spoken-amount";
import type { AssistantAction, AssistantPlan, Clarification, DayLesson, RosterEntry, TeacherIntent } from "./types";

export interface ResolveContext {
  roster: RosterEntry[];
  /** The teacher's lessons today (Asia/Damascus), in order. */
  today: DayLesson[];
}

type Step = { action: AssistantAction } | { question: Clarification } | { showDay: true };

function student(name: string, ctx: ResolveContext): { id: string } | { question: Clarification } {
  const m = resolveMention(name, ctx.roster);
  if (m.kind === "one") return { id: m.id };
  if (m.kind === "many") return { question: { code: "which_student", name, candidates: m.ids } };
  return { question: { code: "unknown_student", name } };
}

/** Today's lesson for a student that can still be recorded, or why there is none. */
function openLesson(studentId: string, ctx: ResolveContext): { lesson: DayLesson } | { question: Clarification } {
  const theirs = ctx.today.filter((l) => l.studentId === studentId);
  if (theirs.length === 0) return { question: { code: "no_lesson_today", studentId } };
  const open = theirs.find((l) => l.state === "open");
  return open ? { lesson: open } : { question: { code: "already_recorded", studentId } };
}

function attendance(intent: Extract<TeacherIntent, { kind: "attendance" }>, ctx: ResolveContext): Step {
  const s = student(intent.who.name, ctx);
  if ("question" in s) return s;
  const l = openLesson(s.id, ctx);
  if ("question" in l) return l;
  return { action: { kind: "record_attendance", lessonId: l.lesson.id, studentId: s.id, outcome: intent.outcome } };
}

function payment(intent: Extract<TeacherIntent, { kind: "payment" }>, ctx: ResolveContext): Step {
  const s = student(intent.who.name, ctx);
  if ("question" in s) return s;
  const amount = parseSpokenAmount(intent.amountText);
  if (amount <= 0) return { question: { code: "amount_unclear", text: intent.amountText } };
  return { action: { kind: "log_payment", studentId: s.id, amount } };
}

/**
 * A note belongs to a lesson that happened (canWriteNote). With no name, it goes to the
 * day's only recorded lesson; with several, the assistant asks which.
 */
function note(intent: Extract<TeacherIntent, { kind: "note" }>, ctx: ResolveContext): Step {
  const covered = intent.covered.trim();
  if (!covered) return { question: { code: "empty_note" } };
  let pool = ctx.today.filter((l) => l.state === "done");
  if (intent.who) {
    const s = student(intent.who.name, ctx);
    if ("question" in s) return s;
    pool = pool.filter((l) => l.studentId === s.id);
    if (pool.length === 0) return { question: { code: "no_lesson_today", studentId: s.id } };
  }
  const [lesson] = pool;
  if (pool.length !== 1 || !lesson) return { question: { code: "which_lesson" } };
  const homework = intent.homework?.trim() || undefined;
  return { action: { kind: "write_note", lessonId: lesson.id, studentId: lesson.studentId, covered, homework } };
}

function step(intent: TeacherIntent, ctx: ResolveContext): Step {
  switch (intent.kind) {
    case "attendance":
      return attendance(intent, ctx);
    case "payment":
      return payment(intent, ctx);
    case "note":
      return note(intent, ctx);
    case "show_day":
      return { showDay: true };
  }
}

/**
 * One sentence may carry several intents ("أحمد دفع ستمية وسامر غاب"). Each becomes an action
 * for the confirmation card or a question; nothing is written here. The same lesson is never
 * recorded twice in one card.
 */
export function resolveIntents(intents: TeacherIntent[], ctx: ResolveContext): AssistantPlan {
  const plan: AssistantPlan = { actions: [], questions: [], showDay: false };
  let day = ctx;
  for (const intent of intents) {
    const s = step(intent, day);
    if ("showDay" in s) plan.showDay = true;
    else if ("question" in s) plan.questions.push(s.question);
    else if (!duplicateRecord(plan.actions, s.action)) {
      plan.actions.push(s.action);
      day = afterAction(day, s.action);
    }
  }
  return plan;
}

/** "خلصت حصة أحمد، أخدنا المعادلات": the note in the same sentence sees the lesson as done. */
function afterAction(ctx: ResolveContext, a: AssistantAction): ResolveContext {
  if (a.kind !== "record_attendance") return ctx;
  const state = a.outcome === "done" ? "done" : "closed";
  return { ...ctx, today: ctx.today.map((l) => (l.id === a.lessonId ? { ...l, state } : l)) };
}

function duplicateRecord(actions: AssistantAction[], a: AssistantAction): boolean {
  return a.kind === "record_attendance" && actions.some((x) => x.kind === "record_attendance" && x.lessonId === a.lessonId);
}

import {
  addDays,
  generationWindow,
  holdsTime,
  planOccurrences,
  splitConflicts,
  toLocal,
  effectiveStatus,
  type Occurrence,
} from "@hessa/domain";
import type { Lesson, PlanRecord } from "../types";
import type { State } from "./store";

/** Seed history: lessons older than this many days start as done, newer ones wait to be recorded. */
const SEED_RECORDED_BEFORE_DAYS = 3;

const lessonId = (plan: PlanRecord, o: Occurrence) => `l-${plan.id}-${o.start}`;

function toLesson(plan: PlanRecord, o: Occurrence, status: Lesson["status"]): Lesson {
  return {
    id: lessonId(plan, o), planId: plan.id, teacherId: plan.teacherId, studentId: plan.studentId, offeringId: plan.offeringId,
    mode: plan.mode, start: o.start, end: o.end, status, price: o.price, isTrial: false, fromPlan: true,
  };
}

/**
 * The nightly job (PRD 16.4): keeps every running plan's lessons 28 days ahead. Lessons that
 * would clash are not created and their dates are kept on the plan. With `withHistory`, also
 * fills the plan's past (used once, for the demo seed).
 */
export function syncPlans(state: State, withHistory = false): State {
  const today = toLocal(state.now).date;
  let lessons = state.lessons;
  const plans = state.plans.map((plan) => {
    const status = effectiveStatus(plan, today);
    if (status !== "active" && status !== "paused") return plan;
    const window = generationWindow(plan, today);
    const from = withHistory ? plan.startsOn : window.from;
    const existing = new Set(lessons.map((l) => l.id));
    const wanted = planOccurrences({ plan, from, to: window.to }).filter((o) => !existing.has(lessonId(plan, o)));
    const busy = lessons.filter((l) => holdsTime(l.status) && l.planId !== plan.id);
    const { ok, conflicts } = splitConflicts(wanted, {
      teacherLessons: busy.filter((l) => l.teacherId === plan.teacherId),
      studentLessons: busy.filter((l) => l.studentId === plan.studentId),
      gapMin: state.teachers.find((t) => t.id === plan.teacherId)?.schedule.gapMin ?? 0,
    });
    const recordedBefore = addDays(today, -SEED_RECORDED_BEFORE_DAYS);
    lessons = [...lessons, ...ok.map((o) => toLesson(plan, o, o.date < recordedBefore ? "done" : "scheduled"))];
    const skipped = [...new Set([...plan.skipped, ...conflicts.map((c) => c.date)])];
    return { ...plan, status, skipped };
  });
  return { ...state, plans, lessons };
}

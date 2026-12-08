import {
  addDays,
  generationWindow,
  holdsTime,
  isOnHoliday,
  planOccurrences,
  splitConflicts,
  toLocal,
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

/** Plan dates not yet booked, minus the teacher's days off: those are never booked again (T4). */
function wantedOccurrences({ state, plan, range }: { state: State; plan: PlanRecord; range: { from: string; to: string } }): Occurrence[] {
  const existing = new Set(state.lessons.map((l) => l.id));
  const exceptions = state.teachers.find((t) => t.id === plan.teacherId)?.schedule.exceptions ?? [];
  return planOccurrences({ plan, from: range.from, to: range.to }).filter((o) => !existing.has(lessonId(plan, o)) && !isOnHoliday({ lesson: o, exceptions }));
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
    if (plan.status !== "active" && plan.status !== "paused") return plan;
    // A finished pause becomes active again; a coming or current pause stays "paused" so both sides see it.
    const pauseOver = plan.status === "paused" && !!plan.pause && today > plan.pause.to;
    const status = pauseOver ? "active" : plan.status;
    const window = generationWindow(plan, today);
    const from = withHistory ? plan.startsOn : window.from;
    const wanted = wantedOccurrences({ state: { ...state, lessons }, plan, range: { from, to: window.to } });
    const busy = lessons.filter((l) => holdsTime(l.status) && l.planId !== plan.id);
    const { ok, conflicts } = splitConflicts(wanted, {
      teacherLessons: busy.filter((l) => l.teacherId === plan.teacherId),
      studentLessons: busy.filter((l) => l.studentId === plan.studentId),
      gapMin: state.teachers.find((t) => t.id === plan.teacherId)?.schedule.gapMin ?? 0,
    });
    const recordedBefore = addDays(today, -SEED_RECORDED_BEFORE_DAYS);
    lessons = [...lessons, ...ok.map((o) => toLesson(plan, o, o.date < recordedBefore ? "done" : "scheduled"))];
    // Recomputed each run: a clash that went away stops being listed, and past dates drop off.
    const skipped = [...new Set(conflicts.map((c) => c.date))].filter((d) => d >= today);
    return { ...plan, status, pause: pauseOver ? undefined : plan.pause, skipped };
  });
  return { ...state, plans, lessons };
}

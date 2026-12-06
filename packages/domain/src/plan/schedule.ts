import { addDays, fromLocal, weekdayOf, type LocalDate } from "../time/damascus";
import { MINUTE_MS, overlaps, widen, type Interval } from "../time/units";
import { PLAN_RULES, type Plan, type PlanPause } from "./types";

export interface Occurrence extends Interval {
  date: LocalDate;
  price: number;
}

/** The price valid on a date: the latest entry that has started. */
export function priceOn(plan: Pick<Plan, "prices">, date: LocalDate): number {
  const valid = plan.prices.filter((p) => p.effectiveFrom <= date).sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
  return (valid.at(-1) ?? plan.prices[0])!.price;
}

const isPaused = (pause: PlanPause | undefined, date: LocalDate) => !!pause && date >= pause.from && date <= pause.to;

/**
 * Every lesson the plan wants between two dates (inclusive), before any conflict check.
 * It ignores status on purpose (offers are previewed with it); callers generate only for running plans.
 */
export function planOccurrences(input: { plan: Plan; from: LocalDate; to: LocalDate }): Occurrence[] {
  const { plan } = input;
  const out: Occurrence[] = [];
  const first = input.from > plan.startsOn ? input.from : plan.startsOn;
  for (let date = first; date <= input.to; date = addDays(date, 1)) {
    if (isPaused(plan.pause, date)) continue;
    for (const slot of plan.slots.filter((s) => s.weekday === weekdayOf(date))) {
      const start = fromLocal(date, slot.startMin);
      out.push({ date, start, end: start + plan.durationMin * MINUTE_MS, price: priceOn(plan, date) });
    }
  }
  return out;
}

export interface Busy {
  teacherLessons: Interval[];
  studentLessons: Interval[];
  gapMin: number;
}

/**
 * Splits wanted lessons into those that can be created and those that clash (PRD 16.4):
 * a clashing lesson is not created, and both sides are told.
 */
export function splitConflicts(occurrences: Occurrence[], busy: Busy): { ok: Occurrence[]; conflicts: Occurrence[] } {
  const clashes = (o: Occurrence) =>
    busy.teacherLessons.some((l) => overlaps(o, widen(l, busy.gapMin))) || busy.studentLessons.some((l) => overlaps(o, l));
  return { ok: occurrences.filter((o) => !clashes(o)), conflicts: occurrences.filter(clashes) };
}

/**
 * The days lessons should exist for: 28 days from the plan start, then kept 28 days ahead
 * of today by the nightly job (PRD 16.4). Both ends inclusive.
 */
export function generationWindow(plan: Pick<Plan, "startsOn">, today: LocalDate): { from: LocalDate; to: LocalDate } {
  const from = plan.startsOn > today ? plan.startsOn : today;
  return { from, to: addDays(from, PLAN_RULES.horizonDays - 1) };
}

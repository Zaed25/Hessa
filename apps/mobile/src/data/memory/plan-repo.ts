import {
  acceptOffer,
  addDays,
  changePrice,
  endPlan,
  err,
  generationWindow,
  holdsTime,
  ok,
  pausePlan,
  planOccurrences,
  previewPriceChange,
  splitConflicts,
  toLocal,
  validateOffer,
  HOUR_MS,
  PLAN_RULES,
  type Plan,
  type PlanError,
  type Result,
} from "@hessa/domain";
import type { PlanActionError, PlanDraft, PlanRepository } from "../repositories";
import type { PlanRecord } from "../types";
import { syncPlans } from "./plan-sync";
import type { MemoryStore } from "./store";

type Outcome = Result<PlanRecord, PlanActionError>;

/** Shared helpers for the plan operations below. */
function planContext(store: MemoryStore) {
  const today = () => toLocal(store.state.now).date;
  const find = (id: string) => {
    const plan = store.state.plans.find((p) => p.id === id);
    return plan && expireOnRead(plan, store.state.now);
  };
  const save = (plan: PlanRecord, sync = false) =>
    store.update((s) => {
      const next = { ...s, plans: s.plans.map((p) => (p.id === plan.id ? plan : p)) };
      return sync ? syncPlans(next) : next;
    });

  /** Applies a pure plan rule and stores the result; `effect` adjusts lessons in the same write. */
  const move = (id: string, step: (p: PlanRecord) => Result<Plan, PlanError>, effect?: (p: PlanRecord) => void): Outcome => {
    const current = find(id);
    if (!current) return err("not_found");
    const result = step(current);
    if (!result.ok) return result;
    const next: PlanRecord = { ...current, ...result.value };
    effect?.(next);
    save(next, next.status === "active");
    return ok(next);
  };

  /** Cancels this plan's booked lessons in a date range, with no fee (pause, end: PRD 16.4). */
  const cancelLessons = (planId: string, from: string, to: string) =>
    store.update((s) => ({
      ...s,
      lessons: s.lessons.map((l) => {
        const date = toLocal(l.start).date;
        const inRange = l.planId === planId && l.status === "scheduled" && date >= from && date <= to && l.start > s.now;
        return inRange ? { ...l, status: "cancelled" } : l;
      }),
    }));

  const preview = (draft: PlanDraft) => {
    const plan = draftToPlan(store, draft);
    const window = generationWindow(plan, today());
    // Lessons other running plans will create in this window count too, not only the ones already generated.
    const planned = store.state.plans
      .filter((p) => p.status === "active" || p.status === "paused")
      .flatMap((p) => planOccurrences({ plan: p, ...window }).map((o) => ({ ...o, teacherId: p.teacherId, studentId: p.studentId })));
    const busy = [...store.state.lessons.filter((l) => holdsTime(l.status)), ...planned];
    const teacher = store.state.teachers.find((t) => t.id === draft.teacherId);
    return splitConflicts(planOccurrences({ plan, ...window }), {
      teacherLessons: busy.filter((l) => l.teacherId === draft.teacherId),
      studentLessons: busy.filter((l) => l.studentId === draft.studentId),
      gapMin: teacher?.schedule.gapMin ?? 0,
    });
  };

  return { today, find, save, move, cancelLessons, preview };
}

type PlanContext = ReturnType<typeof planContext>;

export function planRepo(store: MemoryStore): PlanRepository {
  const ctx = planContext(store);
  const { today, find, move, cancelLessons, preview } = ctx;
  return {
    forTeacher: async (teacherId) => store.state.plans.filter((p) => p.teacherId === teacherId).map((p) => expireOnRead(p, store.state.now)),
    forStudents: async (ids) => store.state.plans.filter((p) => ids.includes(p.studentId)).map((p) => expireOnRead(p, store.state.now)),
    get: async (id) => find(id),
    preview: async (draft) => preview(draft),
    offer: async (draft) => {
      if (!store.state.offerings.some((o) => o.id === draft.offeringId)) return err("not_found");
      const plan = draftToPlan(store, draft);
      const valid = validateOffer({ plan, today: today() });
      if (!valid.ok) return valid;
      if (preview(draft).conflicts.length > 0) return err("has_conflicts");
      const record: PlanRecord = { ...plan, ...draft, id: store.newId("p"), status: "offered", offeredAt: store.state.now, skipped: [] };
      store.update((s) => ({ ...s, plans: [...s.plans, record] }));
      return ok(record);
    },
    accept: async (id) => move(id, (p) => acceptOffer(p, store.state.now)),
    decline: async (id) => move(id, (p) => (p.status === "offered" ? ok({ ...p, status: "declined" }) : err(p.status === "expired" ? "offer_expired" : "invalid_state"))),
    ...priceOperations(store, ctx),
    pause: async ({ id, from, to }) => move(id, (p) => pausePlan({ plan: p, from, to }), () => cancelLessons(id, from, to)),
    end: async (id) => move(id, endPlan, () => cancelLessons(id, today(), addDays(today(), END_CANCEL_DAYS))),
  };
}

function draftToPlan(store: MemoryStore, draft: PlanDraft): Plan {
  // Callers check the offering exists first; 0 only reaches previews of a broken draft.
  const durationMin = store.state.offerings.find((o) => o.id === draft.offeringId)?.durationMin ?? 0;
  return {
    slots: draft.slots, durationMin, prices: [{ price: draft.price, effectiveFrom: draft.startsOn }],
    startsOn: draft.startsOn, status: "offered",
  };
}

/** Ending cancels every booked lesson from today on; plans never run this far ahead. */
const END_CANCEL_DAYS = PLAN_RULES.horizonDays * 2;

/**
 * Read-time expiry (PRD 16.4): an unanswered offer closes after 72 hours, and a price change
 * drops when unanswered for 72 hours or when its start date is no longer in the future.
 */
function expireOnRead(plan: PlanRecord, now: number): PlanRecord {
  const window = PLAN_RULES.offerValidHours * HOUR_MS;
  const offerLate = plan.status === "offered" && plan.offeredAt !== undefined && now >= plan.offeredAt + window;
  const change = plan.change;
  const changeLate = !!change && (now >= change.proposedAt + window || change.effectiveFrom <= toLocal(now).date);
  if (!offerLate && !changeLate) return plan;
  return { ...plan, status: offerLate ? "expired" : plan.status, change: changeLate ? undefined : change };
}

/** Done lessons keep their price; only booked lessons on or after the date change (PRD 16.4). */
function repriceFrom(store: MemoryStore, input: { planId: string; from: string; price: number }) {
  store.update((s) => ({
    ...s,
    lessons: s.lessons.map((l) =>
      l.planId === input.planId && l.status === "scheduled" && toLocal(l.start).date >= input.from ? { ...l, price: input.price } : l,
    ),
  }));
}

/** Teacher proposes a new price; the family sees which lessons change and answers (PRD 16.4). */
function priceOperations(store: MemoryStore, { find, save, move }: PlanContext): Pick<PlanRepository, "proposePrice" | "previewPrice" | "answerPrice"> {
  return {
    proposePrice: async ({ id, price, effectiveFrom }) => {
      const current = find(id);
      if (!current) return err("not_found");
      if (current.change) return err("change_pending");
      const checked = changePrice({ plan: current, price, effectiveFrom, now: store.state.now, by: "teacher" });
      if (!checked.ok) return checked;
      const next = { ...current, change: { price, effectiveFrom, proposedAt: store.state.now } };
      save(next);
      return ok(next);
    },
    previewPrice: async (id) => {
      const plan = find(id);
      if (!plan?.change) return { count: 0 };
      const lessons = store.state.lessons.filter((l) => l.planId === id);
      return previewPriceChange({ lessons, effectiveFrom: plan.change.effectiveFrom, newPrice: plan.change.price });
    },
    answerPrice: async ({ id, accept }) => {
      const current = find(id);
      if (!current?.change) return err("no_change");
      const { change } = current;
      if (!accept) {
        save({ ...current, change: undefined });
        return ok({ ...current, change: undefined });
      }
      // The family accepts the teacher's proposal, so the change is applied as the teacher's.
      const applied = move(id, (p) => changePrice({ plan: p, price: change.price, effectiveFrom: change.effectiveFrom, now: store.state.now, by: "teacher" }), (p) => {
        p.change = undefined;
        repriceFrom(store, { planId: id, from: change.effectiveFrom, price: change.price });
      });
      // A proposal that can no longer apply is dropped, so neither side stays stuck on it.
      if (!applied.ok) save({ ...current, change: undefined });
      return applied;
    },
  };
}

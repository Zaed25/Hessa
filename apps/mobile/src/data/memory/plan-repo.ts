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
  PLAN_RULES,
  actsFor,
  type BookingActor,
  type Plan,
  type PlanError,
  type Result,
} from "@hessa/domain";
import type { PlanActionError, PlanDraft, PlanRepository } from "../repositories";
import type { PlanRecord } from "../types";
import { studentGate } from "./booking-gate";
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
      const offering = store.state.offerings.find((o) => o.id === draft.offeringId && o.teacherId === draft.teacherId);
      if (!offering) return err("not_found");
      if (offering.paused) return err("offering_paused");
      // The family no longer sees an archived child, so no new plan can reach it (G2).
      if (!store.state.students.some((s) => s.id === draft.studentId && !s.archived)) return err("not_found");
      const plan = draftToPlan(store, draft);
      const valid = validateOffer({ plan, today: today() });
      if (!valid.ok) return valid;
      if (preview(draft).conflicts.length > 0) return err("has_conflicts");
      const record: PlanRecord = { ...plan, ...draft, id: store.newId("p"), status: "offered", offeredAt: store.state.now, skipped: [] };
      store.update((s) => ({ ...s, plans: [...s.plans, record] }));
      return ok(record);
    },
    accept: async ({ id, actor }) => {
      const allowed = canAnswer(store, { id, actor, accepting: true });
      return allowed.ok ? move(id, acceptOffer) : allowed;
    },
    decline: async ({ id, actor }) => {
      const allowed = canAnswer(store, { id, actor, accepting: false });
      return allowed.ok ? move(id, (p) => (p.status === "offered" ? ok({ ...p, status: "declined" }) : err("invalid_state"))) : allowed;
    },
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

/** A price notice is news until its date arrives; after that the plan header shows the price. */
function expireOnRead(plan: PlanRecord, now: number): PlanRecord {
  if (!plan.notice || plan.notice.effectiveFrom > toLocal(now).date) return plan;
  return { ...plan, notice: undefined };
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

/** The teacher changes the price from a date; booked lessons from then on follow (PRD 16.4, §19.3). */
function priceOperations(store: MemoryStore, { find, move }: PlanContext): Pick<PlanRepository, "changePrice" | "previewPrice"> {
  const affected = ({ id, price, effectiveFrom }: { id: string; price: number; effectiveFrom: string }) =>
    previewPriceChange({ lessons: store.state.lessons.filter((l) => l.planId === id), effectiveFrom, newPrice: price });
  return {
    previewPrice: async (draft) => affected(draft),
    changePrice: async (draft) => {
      if (!find(draft.id)) return err("not_found");
      const { count } = affected(draft);
      return move(draft.id, (p) => changePrice({ plan: p, price: draft.price, effectiveFrom: draft.effectiveFrom, now: store.state.now, by: "teacher" }), (p) => {
        p.notice = { price: draft.price, effectiveFrom: draft.effectiveFrom, at: store.state.now, count };
        repriceFrom(store, { planId: draft.id, from: draft.effectiveFrom, price: draft.price });
      });
    },
  };
}

/**
 * Only the student's own family answers an offer. A student accepting for themself meets the
 * platform's rules (PRD §20): a weekly home visit for a minor is the guardian's to accept.
 */
function canAnswer(store: MemoryStore, input: { id: string; actor: BookingActor; accepting: boolean }): Result<true, PlanActionError> {
  const plan = store.state.plans.find((p) => p.id === input.id);
  const child = store.state.students.find((s) => s.id === plan?.studentId);
  if (!plan || !child) return err("not_found");
  if (!actsFor(input.actor, child)) return err("not_your_child");
  if (!input.accepting) return ok(true);
  const gate = studentGate(store, { actor: input.actor, child, mode: plan.mode });
  if (!gate.ok) return gate;
  return gate.value.awaitGuardian ? err("guardian_must_accept") : ok(true);
}

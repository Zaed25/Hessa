import { err, ok, type Result } from "../shared/result";
import { addDays, toLocal, type LocalDate } from "../time/damascus";
import { DAY_MS, HOUR_MS, type Instant } from "../time/units";
import { PLAN_RULES, type Plan, type PlanError, type PlanSlot } from "./types";

const slotValid = (s: PlanSlot) => s.startMin >= 0 && s.startMin < 24 * 60 && s.startMin % 15 === 0;

/** Checked when the teacher sends an offer. */
export function validateOffer(input: { plan: Plan; today: LocalDate }): Result<Plan, PlanError> {
  const { plan } = input;
  if (plan.slots.length === 0) return err("no_slots");
  if (!plan.slots.every(slotValid)) return err("slot_invalid");
  if (plan.startsOn < input.today) return err("starts_in_past");
  if (plan.prices.length === 0 || plan.prices.some((p) => !Number.isInteger(p.price) || p.price <= 0)) return err("price_invalid");
  return ok(plan);
}

/** The family accepts within 72 hours of the offer. */
export function acceptOffer(plan: Plan, now: Instant): Result<Plan, PlanError> {
  if (plan.status !== "offered") return err("invalid_state");
  if (plan.offeredAt !== undefined && now >= plan.offeredAt + PLAN_RULES.offerValidHours * HOUR_MS) return err("offer_expired");
  return ok({ ...plan, status: "active" });
}

/**
 * A price change starts tomorrow at the earliest and never touches lessons before its date
 * (PRD 16.4). Lessons already done keep their price because charges are stored per lesson.
 */
export function changePrice(input: { plan: Plan; price: number; effectiveFrom: LocalDate; now: Instant }): Result<Plan, PlanError> {
  const tomorrow = addDays(toLocal(input.now).date, 1);
  if (input.effectiveFrom < tomorrow) return err("effective_too_soon");
  if (!Number.isInteger(input.price) || input.price <= 0) return err("price_invalid");
  const prices = [...input.plan.prices.filter((p) => p.effectiveFrom !== input.effectiveFrom), { price: input.price, effectiveFrom: input.effectiveFrom }];
  return ok({ ...input.plan, prices });
}

/** Either side can pause for up to 60 days; no fees for lessons in the pause (PRD 16.4, 17.3). */
export function pausePlan(input: { plan: Plan; from: LocalDate; to: LocalDate }): Result<Plan, PlanError> {
  if (input.plan.status !== "active") return err("invalid_state");
  if (input.to < input.from) return err("pause_invalid");
  const days = (Date.parse(input.to) - Date.parse(input.from)) / DAY_MS + 1;
  if (days > PLAN_RULES.maxPauseDays) return err("pause_too_long");
  return ok({ ...input.plan, status: "paused", pause: { from: input.from, to: input.to } });
}

export function endPlan(plan: Plan): Result<Plan, PlanError> {
  if (plan.status !== "active" && plan.status !== "paused") return err("invalid_state");
  return ok({ ...plan, status: "ended" });
}

/** A pause ends by itself: after its last day the plan counts as active again. */
export function effectiveStatus(plan: Plan, today: LocalDate): Plan["status"] {
  if (plan.status === "paused" && plan.pause && today > plan.pause.to) return "active";
  return plan.status;
}

/** "6 lessons go from 50,000 to 60,000, first one on 1 March" (PRD 16.4 preview). */
export function previewPriceChange(input: {
  lessons: { start: Instant; price: number; status: string }[];
  effectiveFrom: LocalDate;
  newPrice: number;
}): { count: number; first?: Instant; oldPrice?: number } {
  const affected = input.lessons
    .filter((l) => l.status === "scheduled" && toLocal(l.start).date >= input.effectiveFrom && l.price !== input.newPrice)
    .sort((a, b) => a.start - b.start);
  return { count: affected.length, first: affected[0]?.start, oldPrice: affected[0]?.price };
}

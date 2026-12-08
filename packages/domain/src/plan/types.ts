import type { LocalDate, Weekday } from "../time/damascus";
import type { Instant } from "../time/units";

/** One weekly lesson time. A plan can have a different time per day (PRD 16.4). */
export interface PlanSlot {
  weekday: Weekday;
  startMin: number;
}

/** Prices are dated so lessons generated later still get the price valid on their day (PRD 17.3). */
export interface PlanPrice {
  price: number;
  effectiveFrom: LocalDate;
}

export interface PlanPause {
  from: LocalDate;
  to: LocalDate;
}

export interface Plan {
  slots: PlanSlot[];
  durationMin: number;
  prices: PlanPrice[];
  startsOn: LocalDate;
  /** "expired" is kept for old data only: offers no longer time out (PRD §19.3). */
  status: "offered" | "active" | "paused" | "ended" | "declined" | "expired";
  pause?: PlanPause;
  offeredAt?: Instant;
}

export const PLAN_RULES = {
  /** Lessons exist this far ahead; a nightly job keeps extending it. */
  horizonDays: 28,
  maxPauseDays: 60,
} as const;

export type PlanError =
  | "no_slots"
  | "slot_invalid"
  | "starts_in_past"
  | "price_invalid"
  | "effective_too_soon"
  | "pause_too_long"
  | "pause_invalid"
  | "invalid_state"
  | "not_allowed";

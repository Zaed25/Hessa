import { HOUR_MS, type Instant } from "../time/units";
import { LATE_CANCELLATION_WINDOW_HOURS, type CancellationPolicy, type LessonStatus } from "./types";

/** Amounts are whole Syrian pounds. */
export function lateFee(price: number, policy: CancellationPolicy): number {
  if (policy === "none") return 0;
  // Rounded down: when a split is uneven, the family pays the smaller half.
  return policy === "half" ? Math.floor(price / 2) : price;
}

export interface FamilyCancellation {
  status: Extract<LessonStatus, "cancelled" | "cancelled_late">;
  fee: number;
}

/** What a family cancellation costs; the app shows this before the family confirms. */
export function previewFamilyCancellation(input: {
  lessonStart: Instant;
  cancelAt: Instant;
  price: number;
  policy: CancellationPolicy;
}): FamilyCancellation {
  const isLate = input.lessonStart - input.cancelAt < LATE_CANCELLATION_WINDOW_HOURS * HOUR_MS;
  return isLate
    ? { status: "cancelled_late", fee: lateFee(input.price, input.policy) }
    : { status: "cancelled", fee: 0 };
}

/** The ledger charge a lesson outcome creates (PRD 16.5). */
export function chargeFor(input: { status: LessonStatus; price: number; policy: CancellationPolicy }): number {
  switch (input.status) {
    case "done":
      return input.price;
    case "student_absent":
    case "cancelled_late":
      return lateFee(input.price, input.policy);
    default:
      return 0;
  }
}

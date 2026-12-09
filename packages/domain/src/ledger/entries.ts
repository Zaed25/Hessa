import { chargeFor } from "../lesson/fees";
import type { CancellationPolicy, LessonStatus } from "../lesson/types";
import { err, ok, type Result } from "../shared/result";
import { HOUR_MS, type Instant } from "../time/units";
import { LEDGER_RULES, type LedgerEntry, type LedgerError, type Party, type PaymentMethod } from "./types";

type Draft = Omit<LedgerEntry, "id">;

/** Stored reason code; the app shows it in Arabic. */
export const WITHDRAWN_BY_FAMILY = "withdrawn_by_family";

/** The person who received the money confirms it: a family-logged payment waits for the teacher. */
export function logPayment(input: { amount: number; by: Party; method: PaymentMethod; now: Instant; lessonId?: string }): Result<Draft, LedgerError> {
  if (!Number.isInteger(input.amount) || input.amount <= 0) return err("amount_invalid");
  return ok({
    kind: "payment", amount: -input.amount, method: input.method, at: input.now, createdBy: input.by,
    status: input.by === "teacher" ? "confirmed" : "pending",
    // Paying after one lesson (PRD §20) names it, so that lesson is not suggested again.
    ...(input.lessonId ? { lessonId: input.lessonId } : {}),
  });
}

export function confirmPayment(entry: LedgerEntry, by: Party): Result<LedgerEntry, LedgerError> {
  if (by !== "teacher") return err("not_allowed");
  if (entry.kind !== "payment" || entry.status !== "pending") return err("invalid_state");
  return ok({ ...entry, status: "confirmed" });
}

export function rejectPayment(input: { entry: LedgerEntry; by: Party; reason: string }): Result<LedgerEntry, LedgerError> {
  if (input.by !== "teacher") return err("not_allowed");
  if (input.entry.kind !== "payment" || input.entry.status !== "pending") return err("invalid_state");
  if (!input.reason.trim()) return err("reason_required");
  return ok({ ...input.entry, status: "rejected", reason: input.reason.trim() });
}

/** The family can take back a payment they logged until the teacher confirms it; it stays in the history. */
export function withdrawPayment(entry: LedgerEntry, by: Party): Result<LedgerEntry, LedgerError> {
  if (by !== "family") return err("not_allowed");
  if (entry.kind !== "payment" || entry.status !== "pending" || entry.createdBy !== "family") return err("invalid_state");
  return ok({ ...entry, status: "rejected", reason: WITHDRAWN_BY_FAMILY });
}

/** The family can dispute a charge within 48 hours of it being recorded (PRD 16.5). */
export function disputeCharge(input: {
  entry: LedgerEntry;
  all: LedgerEntry[];
  by: Party;
  now: Instant;
}): Result<LedgerEntry, LedgerError> {
  if (input.by !== "family") return err("not_allowed");
  if (input.entry.kind !== "charge" || input.entry.status !== "confirmed" || input.now < input.entry.at) return err("invalid_state");
  if (input.all.some((e) => e.reversalOf === input.entry.id)) return err("already_reversed");
  if (input.entry.disputedAt !== undefined) return err("already_disputed");
  if (input.now - input.entry.at > LEDGER_RULES.disputeWindowHours * HOUR_MS) return err("dispute_window_closed");
  return ok({ ...input.entry, status: "disputed", disputedAt: input.now });
}

/** The teacher keeps a disputed charge; the family sees it confirmed again. */
export function upholdCharge(entry: LedgerEntry, by: Party): Result<LedgerEntry, LedgerError> {
  if (by !== "teacher") return err("not_allowed");
  if (entry.status !== "disputed") return err("invalid_state");
  return ok({ ...entry, status: "confirmed" });
}

/**
 * Corrections are a second line that cancels the first, with a reason; both stay visible.
 * Only the teacher corrects (they hold the record), and each line is reversed at most once.
 */
export function reverseEntry(input: {
  entry: LedgerEntry;
  all: LedgerEntry[];
  by: Party;
  reason: string;
  now: Instant;
}): Result<{ original: LedgerEntry; reversal: Draft }, LedgerError> {
  if (input.by !== "teacher") return err("not_allowed");
  if (!input.reason.trim()) return err("reason_required");
  if (input.entry.kind === "reversal" || input.entry.status === "pending" || input.entry.status === "rejected") return err("invalid_state");
  if (input.all.some((e) => e.reversalOf === input.entry.id)) return err("already_reversed");
  const reversal: Draft = {
    kind: "reversal", amount: -input.entry.amount, status: "confirmed", createdBy: "teacher",
    at: input.now, reversalOf: input.entry.id, reason: input.reason.trim(),
  };
  return ok({ original: { ...input.entry, status: "confirmed" }, reversal });
}

/** A discount or extra item from the teacher, with a reason (PRD 16.6). */
export function adjust(input: { amount: number; by: Party; reason: string; now: Instant }): Result<Draft, LedgerError> {
  if (input.by !== "teacher") return err("not_allowed");
  if (!Number.isInteger(input.amount) || input.amount === 0) return err("amount_invalid");
  if (!input.reason.trim()) return err("reason_required");
  return ok({ kind: "adjustment", amount: input.amount, status: "confirmed", createdBy: "teacher", at: input.now, reason: input.reason.trim() });
}

/** The ledger line a lesson outcome creates, or none when the fee is zero (PRD 18 rule 5). */
export function chargeEntryFor(input: {
  status: LessonStatus;
  price: number;
  policy: CancellationPolicy;
  lessonId: string;
  now: Instant;
}): Draft | undefined {
  const amount = chargeFor(input);
  if (amount === 0) return undefined;
  return { kind: "charge", amount, status: "confirmed", createdBy: "teacher", at: input.now, lessonId: input.lessonId };
}

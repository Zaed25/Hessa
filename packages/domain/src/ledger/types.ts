import type { Instant } from "../time/units";

export type EntryKind = "charge" | "payment" | "adjustment" | "reversal";
export type EntryStatus = "pending" | "confirmed" | "rejected" | "disputed";
export type Party = "family" | "teacher";
export type PaymentMethod = "cash" | "sham_cash" | "transfer" | "other";

/**
 * One ledger line between one teacher and one student. Amounts are signed whole pounds:
 * positive means the family owes more (charge), negative means less (payment, discount).
 * Lines are never edited or deleted; corrections are reversals (PRD 16.6, 17.3).
 */
export interface LedgerEntry {
  id: string;
  kind: EntryKind;
  amount: number;
  status: EntryStatus;
  createdBy: Party;
  at: Instant;
  lessonId?: string;
  reversalOf?: string;
  reason?: string;
  method?: PaymentMethod;
  /** Set on the first dispute; a charge can be disputed once (stakeholder, round 2). */
  disputedAt?: Instant;
}

export const LEDGER_RULES = {
  disputeWindowHours: 48,
  /** Default "gentle reminder" threshold, in lessons owed. */
  reminderLessons: 4,
  reminderEveryDays: 7,
} as const;

export type LedgerError =
  | "amount_invalid"
  | "invalid_state"
  | "not_allowed"
  | "dispute_window_closed"
  | "already_reversed"
  | "reason_required"
  | "already_disputed";

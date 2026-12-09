import { DAY_MS, type Instant } from "../time/units";
import { LEDGER_RULES, type EntryKind, type LedgerEntry } from "./types";

/** Disputed charges still count, shown in another colour (PRD 17.3); pending payments do not. */
const counts = (e: LedgerEntry) => e.status === "confirmed" || e.status === "disputed";

export interface LedgerSummary {
  balance: number;
  pendingPayments: number;
  disputed: number;
  charged: number;
  paid: number;
}

/**
 * Counted lines of these kinds, plus the reversals that cancel them, so a reversed charge
 * lowers "charged" instead of looking like a payment.
 */
function byOriginalKind(entries: LedgerEntry[], kinds: EntryKind[]): LedgerEntry[] {
  const ids = new Set(entries.filter((e) => kinds.includes(e.kind)).map((e) => e.id));
  return entries.filter((e) => counts(e) && (kinds.includes(e.kind) || (e.reversalOf !== undefined && ids.has(e.reversalOf))));
}

export function summarize(entries: LedgerEntry[]): LedgerSummary {
  const sum = (list: LedgerEntry[]) => list.reduce((total, e) => total + e.amount, 0);
  // Negated sums of payments; "+ 0" turns -0 into 0 for display and comparisons.
  const owedBack = (list: LedgerEntry[]) => -sum(list) + 0;
  return {
    balance: sum(entries.filter(counts)),
    pendingPayments: owedBack(entries.filter((e) => e.kind === "payment" && e.status === "pending")),
    disputed: sum(entries.filter((e) => e.status === "disputed")),
    charged: sum(byOriginalKind(entries, ["charge", "adjustment"])),
    paid: owedBack(byOriginalKind(entries, ["payment"])),
  };
}

/** Gentle reminder when the balance reaches N lessons, at most once a week (PRD 16.6). */
export function shouldRemind(input: {
  balance: number;
  lessonPrice: number;
  thresholdLessons?: number;
  lastRemindedAt?: Instant;
  now: Instant;
}): boolean {
  const threshold = (input.thresholdLessons ?? LEDGER_RULES.reminderLessons) * input.lessonPrice;
  const recent = input.lastRemindedAt !== undefined && input.now - input.lastRemindedAt < LEDGER_RULES.reminderEveryDays * DAY_MS;
  return input.balance > 0 && input.balance >= threshold && !recent;
}

/**
 * The amount "قبضت" / "دفعت" starts with: what's left, minus payments already logged and
 * waiting for the teacher, so the same money is not logged twice. Never below zero.
 */
export function suggestedPayment(summary: LedgerSummary): number {
  return Math.max(0, summary.balance - summary.pendingPayments);
}

/**
 * Paying after each lesson (PRD §20): once a lesson is charged, the amount starts with that
 * lesson's charge, or with what's left if that is less. 0 once a payment for that lesson is
 * logged and not rejected or reversed, or when the charge was reversed.
 */
export function lessonPayment(input: { entries: LedgerEntry[]; lessonId: string }): number {
  const { entries, lessonId } = input;
  const reversed = new Set(entries.filter((e) => e.kind === "reversal" && counts(e)).map((e) => e.reversalOf));
  const charge = entries
    .filter((e) => e.kind === "charge" && e.lessonId === lessonId && counts(e) && !reversed.has(e.id))
    .reduce((total, e) => total + e.amount, 0);
  const logged = entries.some((e) => e.kind === "payment" && e.lessonId === lessonId && e.status !== "rejected" && !reversed.has(e.id));
  if (charge <= 0 || logged) return 0;
  return Math.min(charge, suggestedPayment(summarize(entries)));
}

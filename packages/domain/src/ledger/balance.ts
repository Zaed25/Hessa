import { DAY_MS, type Instant } from "../time/units";
import { LEDGER_RULES, type LedgerEntry } from "./types";

/** Disputed charges still count, shown in another colour (PRD 17.3); pending payments do not. */
const counts = (e: LedgerEntry) => e.status === "confirmed" || e.status === "disputed";

export interface LedgerSummary {
  balance: number;
  pendingPayments: number;
  disputed: number;
  charged: number;
  paid: number;
}

export function summarize(entries: LedgerEntry[]): LedgerSummary {
  const sum = (list: LedgerEntry[]) => list.reduce((total, e) => total + e.amount, 0);
  // Negated sums of payments; "+ 0" turns -0 into 0 for display and comparisons.
  const owedBack = (list: LedgerEntry[]) => -sum(list) + 0;
  return {
    balance: sum(entries.filter(counts)),
    pendingPayments: owedBack(entries.filter((e) => e.kind === "payment" && e.status === "pending")),
    disputed: sum(entries.filter((e) => e.status === "disputed")),
    charged: sum(entries.filter((e) => counts(e) && e.amount > 0)),
    paid: owedBack(entries.filter((e) => counts(e) && e.amount < 0)),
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
  return input.balance >= threshold && !recent;
}

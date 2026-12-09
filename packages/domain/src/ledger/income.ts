import { summarize } from "./balance";
import type { LedgerEntry } from "./types";
import type { LessonStatus } from "../lesson/types";
import { toLocal } from "../time/damascus";
import type { Instant } from "../time/units";

/**
 * T10 المدخول (PRD H-T6, round 5d): one month for one teacher, worked out from the lessons and
 * the ledger, never stored. Months are Damascus calendar months ("2026-12").
 */
export type MonthKey = string;

export const monthOf = (at: Instant): MonthKey => toLocal(at).date.slice(0, 7);

export interface MonthIncome {
  /** Lessons that happened this month. */
  lessons: number;
  /** Charges and adjustments dated this month, less their reversals. */
  charged: number;
  /** Confirmed payments dated this month, less their reversals. */
  received: number;
  /** What each student owes now (all months), largest first; settled students are left out. */
  owing: { studentId: string; balance: number }[];
}

type Entry = LedgerEntry & { studentId: string };
const counts = (e: LedgerEntry) => e.status === "confirmed" || e.status === "disputed";

/** A reversal belongs to the kind of the line it cancels, whatever month it was written. */
function originalKind(entries: Entry[]) {
  const kind = new Map(entries.map((e) => [e.id, e.kind]));
  return (e: Entry) => (e.kind === "reversal" && e.reversalOf ? kind.get(e.reversalOf) : e.kind);
}

export function monthlyIncome(input: { month: MonthKey; lessons: { status: LessonStatus; start: Instant }[]; entries: Entry[] }): MonthIncome {
  const kindOf = originalKind(input.entries);
  const inMonth = input.entries.filter((e) => counts(e) && monthOf(e.at) === input.month);
  const sum = (pred: (e: Entry) => boolean) => inMonth.filter(pred).reduce((t, e) => t + e.amount, 0);
  const students = [...new Set(input.entries.map((e) => e.studentId))];
  return {
    lessons: input.lessons.filter((l) => l.status === "done" && monthOf(l.start) === input.month).length,
    charged: sum((e) => kindOf(e) === "charge" || kindOf(e) === "adjustment"),
    received: -sum((e) => kindOf(e) === "payment") + 0,
    owing: students
      .map((studentId) => ({ studentId, balance: summarize(input.entries.filter((e) => e.studentId === studentId)).balance }))
      .filter((s) => s.balance > 0)
      .sort((a, b) => b.balance - a.balance),
  };
}

/** The month before or after, for the arrows. */
export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const index = y * 12 + (m - 1) + by;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

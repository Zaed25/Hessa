import { describe, expect, it } from "vitest";
import { fromLocal } from "../time/damascus";
import { monthlyIncome, monthOf, shiftMonth } from "./income";
import type { LessonStatus } from "../lesson/types";
import type { LedgerEntry } from "./types";

const at = (date: string) => fromLocal(date, 12 * 60);
let n = 0;
const e = (over: Partial<LedgerEntry> & { studentId: string; at: number }): LedgerEntry & { studentId: string } => ({
  id: `e${++n}`, kind: "charge", amount: 400, status: "confirmed", createdBy: "teacher", ...over,
});

describe("monthOf and shiftMonth (Damascus calendar)", () => {
  it("a lesson at 00:30 on 1 Dec in Damascus is December, though UTC is still November", () => {
    expect(monthOf(fromLocal("2026-12-01", 30))).toBe("2026-12");
  });
  it("moves across the year", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("monthlyIncome (PRD H-T6)", () => {
  const charge1 = e({ studentId: "s1", at: at("2026-12-02") });
  const charge2 = e({ studentId: "s1", at: at("2026-12-09") });
  const nov = e({ studentId: "s2", at: at("2026-11-20"), amount: 600 });
  const paid = e({ studentId: "s1", at: at("2026-12-10"), kind: "payment", amount: -400, createdBy: "family" });
  const pending = e({ studentId: "s2", at: at("2026-12-10"), kind: "payment", amount: -600, status: "pending", createdBy: "family" });
  const reversed = e({ studentId: "s1", at: at("2026-12-11"), kind: "reversal", amount: -400, reversalOf: charge2.id, reason: "خطأ" });
  const entries = [charge1, charge2, nov, paid, pending, reversed];
  const lessons: { status: LessonStatus; start: number }[] = [{ status: "done", start: at("2026-12-02") }, { status: "done", start: at("2026-12-09") }, { status: "cancelled", start: at("2026-12-05") }, { status: "done", start: at("2026-11-20") }];

  it("counts this month's lessons, charges less reversals, and confirmed payments only", () => {
    const m = monthlyIncome({ month: "2026-12", lessons, entries });
    expect(m.lessons).toBe(2);
    expect(m.charged).toBe(400); // 400 + 400 − the reversed 400
    expect(m.received).toBe(400); // the pending 600 is not counted
  });

  it("what each student owes is all-time, largest first, settled left out", () => {
    expect(monthlyIncome({ month: "2026-12", lessons, entries }).owing).toEqual([{ studentId: "s2", balance: 600 }]);
  });

  it("a reversal in a later month lowers that month's charges", () => {
    const late = e({ studentId: "s2", at: at("2027-01-03"), kind: "reversal", amount: -600, reversalOf: nov.id, reason: "خطأ" });
    expect(monthlyIncome({ month: "2027-01", lessons, entries: [...entries, late] }).charged).toBe(-600);
  });
});

describe("monthlyIncome, edges (reviewer, 5d)", () => {
  it("a disputed charge still counts as due; a reversed payment lowers received", () => {
    const disputed = e({ studentId: "s1", at: at("2026-12-03"), status: "disputed" });
    const pay = e({ studentId: "s1", at: at("2026-12-04"), kind: "payment", amount: -300, createdBy: "family" });
    const undo = e({ studentId: "s1", at: at("2026-12-05"), kind: "reversal", amount: 300, reversalOf: pay.id, reason: "خطأ" });
    const m = monthlyIncome({ month: "2026-12", lessons: [], entries: [disputed, pay, undo] });
    expect(m.charged).toBe(400);
    expect(m.received).toBe(0);
  });
  it("a lesson at 23:30 on 30 Nov in Damascus is November", () => {
    const late = fromLocal("2026-11-30", 23 * 60 + 30);
    expect(monthlyIncome({ month: "2026-11", lessons: [{ status: "done", start: late }], entries: [] }).lessons).toBe(1);
    expect(monthlyIncome({ month: "2026-12", lessons: [{ status: "done", start: late }], entries: [] }).lessons).toBe(0);
  });
});

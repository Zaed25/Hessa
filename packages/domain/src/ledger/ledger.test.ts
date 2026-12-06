import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { summarize, shouldRemind } from "./balance";
import {
  adjust,
  chargeEntryFor,
  confirmPayment,
  disputeCharge,
  logPayment,
  rejectPayment,
  reverseEntry,
  upholdCharge,
  withdrawPayment,
  WITHDRAWN_BY_FAMILY,
} from "./entries";
import type { LedgerEntry } from "./types";

const NOW = at("2026-02-20", "12:00");
const HOUR = 3_600_000;
const charge = (id: string, amount = 50_000, atTime = NOW): LedgerEntry => ({ id, kind: "charge", amount, status: "confirmed", createdBy: "teacher", at: atTime });
const payment = (status: LedgerEntry["status"] = "pending", createdBy: LedgerEntry["createdBy"] = "family"): LedgerEntry =>
  ({ id: "p", kind: "payment", amount: -10_000, status, createdBy, at: NOW });
const six = ["a", "b", "c", "d", "e", "f"].map((id) => charge(id));
const value = <T>(r: { ok: true; value: T } | { ok: false; error: string }): T => {
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("balance (PRD 16.6, acceptance 9)", () => {
  it("keeps a family payment pending until the teacher confirms it", () => {
    const logged = { ...value(logPayment({ amount: 200_000, by: "family", method: "cash", now: NOW })), id: "p" };
    expect(summarize([...six, logged])).toMatchObject({ balance: 300_000, pendingPayments: 200_000 });
    expect(summarize([...six, value(confirmPayment(logged, "teacher"))])).toMatchObject({ balance: 100_000, paid: 200_000, charged: 300_000 });
  });

  it("does not count a reversed charge as paid", () => {
    const reversal = { ...value(reverseEntry({ entry: charge("a"), all: [], by: "teacher", reason: "غلط", now: NOW })).reversal, id: "r" };
    expect(summarize([charge("a"), charge("b"), reversal])).toMatchObject({ balance: 50_000, charged: 50_000, paid: 0 });
  });

  it("does not count a reversed payment as charged", () => {
    const paid = payment("confirmed", "teacher");
    const reversal = { ...value(reverseEntry({ entry: paid, all: [], by: "teacher", reason: "غلط", now: NOW })).reversal, id: "r" };
    expect(summarize([charge("a"), paid, reversal])).toMatchObject({ balance: 50_000, charged: 50_000, paid: 0 });
  });
});

describe("payments", () => {
  it("counts a teacher-logged payment at once and refuses bad amounts", () => {
    expect(value(logPayment({ amount: 50_000, by: "teacher", method: "sham_cash", now: NOW })).status).toBe("confirmed");
    expect(logPayment({ amount: 0, by: "family", method: "cash", now: NOW })).toEqual({ ok: false, error: "amount_invalid" });
    expect(logPayment({ amount: 10.5, by: "family", method: "cash", now: NOW })).toEqual({ ok: false, error: "amount_invalid" });
  });

  it("only the teacher confirms or rejects, only pending payments, rejection needs a reason", () => {
    expect(confirmPayment(payment(), "family")).toEqual({ ok: false, error: "not_allowed" });
    expect(confirmPayment(payment("confirmed"), "teacher")).toEqual({ ok: false, error: "invalid_state" });
    expect(rejectPayment({ entry: payment(), by: "family", reason: "x" })).toEqual({ ok: false, error: "not_allowed" });
    expect(rejectPayment({ entry: payment(), by: "teacher", reason: " " })).toEqual({ ok: false, error: "reason_required" });
    expect(value(rejectPayment({ entry: payment(), by: "teacher", reason: "ما وصلني" })).status).toBe("rejected");
  });

  it("lets the family withdraw their own pending payment only", () => {
    const withdrawn = value(withdrawPayment(payment(), "family"));
    expect(withdrawn).toMatchObject({ status: "rejected", reason: WITHDRAWN_BY_FAMILY });
    expect(summarize([charge("a"), withdrawn])).toMatchObject({ balance: 50_000, pendingPayments: 0 });
    expect(withdrawPayment(payment(), "teacher")).toEqual({ ok: false, error: "not_allowed" });
    expect(withdrawPayment(payment("confirmed"), "family")).toEqual({ ok: false, error: "invalid_state" });
  });
});

describe("disputes (PRD 16.5, 18)", () => {
  const dispute = (entry: LedgerEntry, now = NOW, all: LedgerEntry[] = [entry]) => disputeCharge({ entry, all, by: "family", now });

  it("is open up to exactly 48 hours", () => {
    expect(dispute(charge("x", 50_000, NOW - 48 * HOUR)).ok).toBe(true);
    expect(dispute(charge("x", 50_000, NOW - 48 * HOUR - 1))).toEqual({ ok: false, error: "dispute_window_closed" });
  });

  it("is for confirmed charges, by the family, once, and not after a reversal", () => {
    expect(disputeCharge({ entry: charge("y"), all: [], by: "teacher", now: NOW })).toEqual({ ok: false, error: "not_allowed" });
    expect(dispute(payment("confirmed"))).toEqual({ ok: false, error: "invalid_state" });
    expect(dispute({ ...charge("y"), status: "disputed" })).toEqual({ ok: false, error: "invalid_state" });
    const reversal = { ...charge("r", -50_000), kind: "reversal" as const, reversalOf: "y" };
    expect(dispute(charge("y"), NOW, [charge("y"), reversal])).toEqual({ ok: false, error: "already_reversed" });
    const disputed = value(dispute(charge("y")));
    expect(summarize([disputed])).toMatchObject({ balance: 50_000, disputed: 50_000 });
    expect(upholdCharge(disputed, "family")).toEqual({ ok: false, error: "not_allowed" });
    const upheld = value(upholdCharge(disputed, "teacher"));
    expect(dispute(upheld)).toEqual({ ok: false, error: "already_disputed" });
  });

  it("resolves by reversal: the original returns to confirmed and nets to zero", () => {
    const disputed = value(dispute(charge("y")));
    const { original, reversal } = value(reverseEntry({ entry: disputed, all: [disputed], by: "teacher", reason: "الحصة ما صارت", now: NOW }));
    expect(original.status).toBe("confirmed");
    expect(summarize([original, { ...reversal, id: "r" }])).toMatchObject({ balance: 0, disputed: 0 });
  });
});

describe("reversals and adjustments", () => {
  it("reverse once, by the teacher, with a reason, never a pending/rejected/reversal line", () => {
    const original = charge("z");
    const reversal = { ...value(reverseEntry({ entry: original, all: [original], by: "teacher", reason: "x", now: NOW })).reversal, id: "r" };
    expect(reverseEntry({ entry: original, all: [original, reversal], by: "teacher", reason: "x", now: NOW })).toEqual({ ok: false, error: "already_reversed" });
    expect(reverseEntry({ entry: original, all: [], by: "family", reason: "x", now: NOW })).toEqual({ ok: false, error: "not_allowed" });
    expect(reverseEntry({ entry: original, all: [], by: "teacher", reason: "", now: NOW })).toEqual({ ok: false, error: "reason_required" });
    for (const entry of [payment("pending"), payment("rejected"), reversal]) {
      expect(reverseEntry({ entry, all: [], by: "teacher", reason: "x", now: NOW })).toEqual({ ok: false, error: "invalid_state" });
    }
  });

  it("adjusts only by the teacher, with a reason and a non-zero whole amount", () => {
    expect(value(adjust({ amount: -10_000, by: "teacher", reason: "خصم أخوة", now: NOW })).amount).toBe(-10_000);
    expect(adjust({ amount: -10_000, by: "family", reason: "x", now: NOW })).toEqual({ ok: false, error: "not_allowed" });
    expect(adjust({ amount: 0, by: "teacher", reason: "x", now: NOW })).toEqual({ ok: false, error: "amount_invalid" });
    expect(adjust({ amount: -10_000, by: "teacher", reason: "", now: NOW })).toEqual({ ok: false, error: "reason_required" });
  });
});

describe("lesson charges (PRD 18 rule 5)", () => {
  const base = { price: 50_000, policy: "half" as const, lessonId: "l1", now: NOW };
  it("writes a line for a fee and none for zero", () => {
    expect(chargeEntryFor({ ...base, status: "done" })).toMatchObject({ kind: "charge", amount: 50_000, lessonId: "l1", status: "confirmed" });
    expect(chargeEntryFor({ ...base, status: "cancelled_late" })?.amount).toBe(25_000);
    expect(chargeEntryFor({ ...base, status: "cancelled" })).toBeUndefined();
    expect(chargeEntryFor({ ...base, status: "teacher_cancelled" })).toBeUndefined();
    expect(chargeEntryFor({ ...base, price: 0, status: "done" })).toBeUndefined();
  });
});

describe("gentle reminder", () => {
  const DAY = 24 * HOUR;
  it("fires at the threshold, at most once a week", () => {
    expect(shouldRemind({ balance: 200_000, lessonPrice: 50_000, now: NOW })).toBe(true);
    expect(shouldRemind({ balance: 150_000, lessonPrice: 50_000, now: NOW })).toBe(false);
    expect(shouldRemind({ balance: 200_000, lessonPrice: 50_000, now: NOW, lastRemindedAt: NOW - 7 * DAY + 1 })).toBe(false);
    expect(shouldRemind({ balance: 200_000, lessonPrice: 50_000, now: NOW, lastRemindedAt: NOW - 7 * DAY })).toBe(true);
  });

  it("uses the teacher's own threshold, and never reminds about a zero balance", () => {
    expect(shouldRemind({ balance: 100_000, lessonPrice: 50_000, thresholdLessons: 2, now: NOW })).toBe(true);
    expect(shouldRemind({ balance: 0, lessonPrice: 0, now: NOW })).toBe(false);
  });
});
